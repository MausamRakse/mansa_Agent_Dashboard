import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const api = axios.create({
  baseURL: API_BASE_URL,
});

const err = (e, fallback) => e?.response?.data?.detail || fallback;

export const getAgents = async () => {
  try {
    const { data } = await api.get("/api/agents");
    return data;
  } catch (e) {
    throw new Error(err(e, "Unable to fetch agents."));
  }
};

export const createAgent = async (payload) => {
  try {
    const { data } = await api.post("/api/agents/create", payload);
    return data;
  } catch (e) {
    throw new Error(err(e, "Unable to create agent."));
  }
};

export const triggerCall = async (payload) => {
  try {
    const { data } = await api.post("/api/calls/trigger", payload);
    return data;
  } catch (e) {
    throw new Error(err(e, "Unable to trigger call."));
  }
};

export const updateAgent = async (agentId, payload) => {
  try {
    const { data } = await api.put(`/api/agents/${agentId}`, payload);
    return data;
  } catch (e) {
    throw new Error(err(e, "Unable to update agent."));
  }
};

export const getCallStatus = async (callId) => {
  try {
    const { data } = await api.get(`/api/calls/status/${callId}`);
    return data;
  } catch (e) {
    throw new Error(err(e, "Unable to fetch call status."));
  }
};

export const getCallLogs = async () => {
  try {
    const { data } = await api.get("/api/calls/logs");
    return data;
  } catch (e) {
    throw new Error(err(e, "Unable to fetch call logs."));
  }
};

export const saveSettings = async (payload) => {
  try {
    const { data } = await api.post("/api/settings", payload);
    return data;
  } catch (e) {
    throw new Error(err(e, "Unable to save settings."));
  }
};

export const getSettings = async () => {
  try {
    const { data } = await api.get("/api/settings");
    return data;
  } catch (e) {
    throw new Error(err(e, "Unable to fetch settings."));
  }
};
