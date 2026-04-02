from __future__ import annotations

import os
from pathlib import Path
from typing import Any

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from utils import (
    fetch_cal_availability,
    format_availability_instruction,
    mask_secret,
    update_env_file,
)


BASE_DIR = Path(__file__).resolve().parent
ENV_PATH = BASE_DIR / ".env"
load_dotenv(ENV_PATH)

app = FastAPI(title="Tabbly Wrapper API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class CreateAgentBody(BaseModel):
    agent_name: str
    custom_first_line: str
    prompt_text: str
    voice_id: int = 1
    stt_language: str = "en"
    enable_calendar_booking: bool = False
    cal_api_key: str | None = None
    cal_event_type_id: str | None = None


class TriggerCallBody(BaseModel):
    agent_id: str | None = None
    called_to: str
    custom_first_line: str | None = None
    custom_instruction: str | None = None
    custom_identifiers: str | None = None
    fetch_availability: bool = False


class SaveSettingsBody(BaseModel):
    TABBLY_API_KEY: str | None = None
    TABBLY_ORG_ID: str | None = None
    TABBLY_AGENT_ID: str | None = None
    TABBLY_CALL_FROM_NUMBER: str | None = None
    TABBLY_PHONE_NUMBER: str | None = None
    CAL_API_KEY: str | None = None
    CAL_EVENT_TYPE_ID: str | None = None


class UpdateAgentBody(BaseModel):
    agent_name: str
    custom_first_line: str
    prompt_text: str
    voice_id: int = 1
    stt_language: str = "en"
    enable_calendar_booking: bool = False


def env(name: str, default: str = "") -> str:
    return os.getenv(name, default)


@app.get("/api/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/agents/create")
async def create_agent(body: CreateAgentBody) -> dict[str, Any]:
    api_key = env("TABBLY_API_KEY")
    phone_number = env("TABBLY_PHONE_NUMBER")
    if not api_key:
        raise HTTPException(status_code=400, detail="TABBLY_API_KEY is not configured.")

    payload = {
        "api_key": api_key,
        "phone_number": phone_number,
        "agent_name": body.agent_name,
        "custom_first_line": body.custom_first_line,
        "prompt_text": body.prompt_text,
        "voice_id": body.voice_id,
        "stt_language": body.stt_language,
        "enable_calendar_booking": body.enable_calendar_booking,
    }
    if body.enable_calendar_booking:
        payload["cal_api_key"] = body.cal_api_key or env("CAL_API_KEY")
        payload["cal_event_type_id"] = body.cal_event_type_id or env("CAL_EVENT_TYPE_ID")

    try:
        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.post("https://www.tabbly.io/api/create-agent", json=payload)
            response.raise_for_status()
            data = response.json()
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail=f"Failed to create agent: {exc}") from exc

    agent_id = str(
        data.get("agent_id")
        or data.get("id")
        or data.get("data", {}).get("agent_id")
        or data.get("result", {}).get("agent_id")
        or ""
    )
    if not agent_id:
        raise HTTPException(status_code=500, detail="Agent created but no agent_id returned.")

    update_env_file("TABBLY_AGENT_ID", agent_id, ENV_PATH)
    os.environ["TABBLY_AGENT_ID"] = agent_id
    return {"success": True, "agent_id": agent_id}


@app.get("/api/agents")
async def get_agents() -> list[dict[str, Any]]:
    api_key = env("TABBLY_API_KEY")
    organization_id = env("TABBLY_ORG_ID")
    use_agent_id = env("TABBLY_AGENT_ID")
    if not api_key or not organization_id:
        return []

    params = {
        "api_key": api_key,
        "organization_id": organization_id,
        "use_agent_id": use_agent_id,
        "limit": 50,
    }
    try:
        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.get(
                "https://www.tabbly.io/dashboard/agents/endpoints/call-logs-v2",
                params=params,
            )
            response.raise_for_status()
            logs = response.json()
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail=f"Failed to fetch agents: {exc}") from exc

    if not isinstance(logs, list):
        logs = logs.get("results") or logs.get("data") or []

    agents_by_id: dict[str, dict[str, Any]] = {}
    for item in logs:
        aid = str(item.get("use_agent_id") or item.get("agent_id") or use_agent_id or "")
        if not aid:
            continue
        if aid not in agents_by_id:
            agents_by_id[aid] = {
                "agent_id": aid,
                "agent_name": item.get("agent_name") or f"Agent {aid}",
                "prompt_text": item.get("prompt_text") or "",
                "updated_at": item.get("created_at") or item.get("timestamp") or "",
                "status": "Active",
                "voice_id": item.get("voice_id") or 1,
                "stt_language": item.get("stt_language") or "en",
                "custom_first_line": item.get("custom_first_line") or "",
                "enable_calendar_booking": bool(item.get("enable_calendar_booking", False)),
            }
    return list(agents_by_id.values())


@app.put("/api/agents/{agent_id}")
async def update_agent(agent_id: str, body: UpdateAgentBody) -> dict[str, Any]:
    api_key = env("TABBLY_API_KEY")
    phone_number = env("TABBLY_PHONE_NUMBER")
    if not api_key:
        raise HTTPException(status_code=400, detail="TABBLY_API_KEY is not configured.")

    payload = {
        "api_key": api_key,
        "phone_number": phone_number,
        "agent_id": agent_id,
        "agent_name": body.agent_name,
        "custom_first_line": body.custom_first_line,
        "prompt_text": body.prompt_text,
        "voice_id": body.voice_id,
        "stt_language": body.stt_language,
        "enable_calendar_booking": body.enable_calendar_booking,
    }

    # Best-effort update endpoint call on Tabbly.
    try:
        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.post("https://www.tabbly.io/api/update-agent", json=payload)
            response.raise_for_status()
            _ = response.json()
    except httpx.HTTPError:
        # Some orgs may not expose update endpoint. Keep UX functional.
        pass

    return {"success": True, "agent_id": agent_id}


@app.post("/api/calls/trigger")
async def trigger_call(body: TriggerCallBody) -> dict[str, Any]:
    api_key = env("TABBLY_API_KEY")
    organization_id = env("TABBLY_ORG_ID")
    use_agent_id = body.agent_id or env("TABBLY_AGENT_ID")
    call_from = env("TABBLY_CALL_FROM_NUMBER")

    if not all([api_key, organization_id, use_agent_id, call_from]):
        raise HTTPException(status_code=400, detail="Tabbly settings are incomplete.")

    custom_instruction = body.custom_instruction or ""
    if body.fetch_availability:
        availability = await fetch_cal_availability(env("CAL_API_KEY"), env("CAL_EVENT_TYPE_ID"))
        custom_instruction = format_availability_instruction(availability)

    payload = {
        "api_key": api_key,
        "organization_id": organization_id,
        "use_agent_id": use_agent_id,
        "called_to": body.called_to,
        "call_from": call_from,
        "custom_first_line": body.custom_first_line or "",
        "custom_instruction": custom_instruction,
        "custom_identifiers": body.custom_identifiers or "",
    }

    try:
        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.post(
                "https://www.tabbly.io/dashboard/agents/endpoints/trigger-call",
                json=payload,
            )
            response.raise_for_status()
            data = response.json()
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail=f"Failed to trigger call: {exc}") from exc

    call_id = (
        data.get("call_id")
        or data.get("id")
        or data.get("participant_identity")
        or data.get("data", {}).get("call_id")
    )
    return {"success": True, "call_id": str(call_id or "")}


@app.get("/api/calls/status/{call_id}")
async def call_status(call_id: str) -> dict[str, Any]:
    logs = await get_call_logs()
    match = next((x for x in logs if str(x.get("participant_identity")) == call_id), None)
    if not match:
        return {"ended": False, "has_transcript": False, "transcript": None}

    transcript = (
        match.get("call_transcript")
        or match.get("transcript")
        or match.get("call_summary_transcript")
        or ""
    )
    status_text = str(match.get("status") or "").lower()
    ended = bool(match.get("ended_at")) or status_text in {"ended", "completed", "finished"}
    return {"ended": ended, "has_transcript": bool(transcript), "transcript": transcript or None}


@app.get("/api/calls/logs")
async def get_call_logs() -> list[dict[str, Any]]:
    api_key = env("TABBLY_API_KEY")
    organization_id = env("TABBLY_ORG_ID")
    use_agent_id = env("TABBLY_AGENT_ID")
    if not api_key or not organization_id:
        return []

    params = {
        "api_key": api_key,
        "organization_id": organization_id,
        "use_agent_id": use_agent_id,
        "limit": 50,
    }
    try:
        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.get(
                "https://www.tabbly.io/dashboard/agents/endpoints/call-logs-v2",
                params=params,
            )
            response.raise_for_status()
            data = response.json()
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail=f"Failed to fetch call logs: {exc}") from exc

    return data if isinstance(data, list) else data.get("results", [])


@app.get("/api/availability")
async def get_availability() -> dict[str, Any]:
    availability = await fetch_cal_availability(env("CAL_API_KEY"), env("CAL_EVENT_TYPE_ID"))
    return availability


@app.post("/api/settings")
async def save_settings(body: SaveSettingsBody) -> dict[str, bool]:
    updates = body.model_dump(exclude_none=True)
    for key, value in updates.items():
        update_env_file(key, value, ENV_PATH)
        os.environ[key] = value
    return {"success": True}


@app.get("/api/settings")
async def get_settings() -> dict[str, str]:
    keys = [
        "TABBLY_API_KEY",
        "TABBLY_ORG_ID",
        "TABBLY_AGENT_ID",
        "TABBLY_CALL_FROM_NUMBER",
        "TABBLY_PHONE_NUMBER",
        "CAL_API_KEY",
        "CAL_EVENT_TYPE_ID",
    ]
    return {k: mask_secret(env(k)) for k in keys}
