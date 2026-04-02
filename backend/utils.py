from __future__ import annotations

from collections import defaultdict
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

import httpx


IST_OFFSET = timedelta(hours=5, minutes=30)
WINDOWS = [
    (9, 11, "9 AM to 11 AM"),
    (11, 13, "11 AM to 1 PM"),
    (13, 15, "1 PM to 3 PM"),
    (15, 17, "3 PM to 5 PM"),
    (17, 19, "5 PM to 7 PM"),
]


def utc_to_ist(utc_str: str) -> tuple[str, int]:
    """Convert UTC ISO string to IST display string and hour."""
    dt = datetime.fromisoformat(utc_str.replace("Z", "+00:00")).astimezone(timezone.utc)
    ist_dt = dt + IST_OFFSET
    display = ist_dt.strftime("%I:%M %p").lstrip("0")
    return display, ist_dt.hour


def get_window_name(hour: int) -> str:
    """Map IST hour to configured 2-hour window label."""
    for start, end, label in WINDOWS:
        if start <= hour < end:
            return label
    return "Outside business hours"


async def fetch_cal_availability(cal_api_key: str, event_type_id: str) -> dict[str, dict[str, list[str]]]:
    """Fetch Cal.com slots for today + next 5 days and group them."""
    if not cal_api_key or not event_type_id:
        return {}

    now_utc = datetime.now(timezone.utc)
    start = now_utc.date().isoformat()
    end = (now_utc + timedelta(days=5)).date().isoformat()

    params = {
        "apiKey": cal_api_key,
        "eventTypeId": event_type_id,
        "startTime": f"{start}T00:00:00.000Z",
        "endTime": f"{end}T23:59:59.999Z",
        "timeZone": "Asia/Kolkata",
    }

    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.get("https://api.cal.com/v1/slots", params=params)
        response.raise_for_status()
        payload = response.json()

    grouped: dict[str, dict[str, list[str]]] = defaultdict(lambda: defaultdict(list))
    slots = payload.get("slots", {})

    if isinstance(slots, dict):
        for date_key, slot_items in slots.items():
            for slot in slot_items:
                slot_time = slot.get("time") or slot.get("start")
                if not slot_time:
                    continue
                display, hour = utc_to_ist(slot_time)
                window = get_window_name(hour)
                if window == "Outside business hours":
                    continue
                grouped[date_key][window].append(display)
    elif isinstance(slots, list):
        for slot in slots:
            slot_time = slot.get("time") or slot.get("start")
            if not slot_time:
                continue
            dt = datetime.fromisoformat(slot_time.replace("Z", "+00:00")).astimezone(timezone.utc) + IST_OFFSET
            date_key = dt.date().isoformat()
            display = dt.strftime("%I:%M %p").lstrip("0")
            window = get_window_name(dt.hour)
            if window == "Outside business hours":
                continue
            grouped[date_key][window].append(display)

    return {d: dict(w) for d, w in grouped.items()}


def format_availability_instruction(availability: dict[str, dict[str, list[str]]]) -> str:
    """Format availability dict as custom instruction text."""
    now_ist = (datetime.now(timezone.utc) + IST_OFFSET).strftime("%Y-%m-%d %I:%M %p").lstrip("0")
    lines = [f"Current Date/Time: {now_ist} IST", "", "AVAILABLE SLOTS:"]
    if not availability:
        lines.append("No slots available for next 5 days.")
        return "\n".join(lines)

    for date_key in sorted(availability.keys()):
        lines.append(f"Date: {date_key}")
        for _, _, label in WINDOWS:
            slots = availability[date_key].get(label, [])
            if slots:
                lines.append(f"  - Window [{label}]: {', '.join(slots)}")
        lines.append("")
    return "\n".join(lines).strip()


def update_env_file(key: str, value: str, env_path: str | Path) -> None:
    """Replace a key=value line in .env; append when missing."""
    env_file = Path(env_path)
    if not env_file.exists():
        env_file.write_text(f"{key}={value}\n", encoding="utf-8")
        return

    lines = env_file.read_text(encoding="utf-8").splitlines()
    replaced = False
    new_lines: list[str] = []
    for line in lines:
        if line.startswith(f"{key}="):
            new_lines.append(f"{key}={value}")
            replaced = True
        else:
            new_lines.append(line)
    if not replaced:
        new_lines.append(f"{key}={value}")

    env_file.write_text("\n".join(new_lines) + "\n", encoding="utf-8")


def mask_secret(value: str | None) -> str:
    if not value:
        return ""
    if len(value) <= 4:
        return "*" * len(value)
    return f"{'.' * (len(value) - 4)}{value[-4:]}"


def parse_transcript(transcript: str) -> list[dict[str, Any]]:
    """Parse transcript text by User/Agent prefixes."""
    messages: list[dict[str, Any]] = []
    for raw_line in transcript.splitlines():
        line = raw_line.strip()
        if not line:
            continue
        if line.startswith("Agent:"):
            messages.append({"role": "agent", "text": line.replace("Agent:", "", 1).strip()})
        elif line.startswith("User:"):
            messages.append({"role": "user", "text": line.replace("User:", "", 1).strip()})
        else:
            messages.append({"role": "system", "text": line})
    return messages
