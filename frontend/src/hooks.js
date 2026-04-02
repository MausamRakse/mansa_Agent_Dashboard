import { useEffect, useState } from "react";
import { getAgents, getCallLogs } from "./api/leadai";

export const useAgents = () => {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    setLoading(true);
    try {
      setAgents(await getAgents());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  return { agents, loading, refresh };
};

export const useCalls = () => {
  const [calls, setCalls] = useState([]);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    setLoading(true);
    try {
      setCalls(await getCallLogs());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  return { calls, loading, refresh };
};
