import { useEffect, useState } from "react";
import { apiGet } from "../api/client";

export default function Home() {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    apiGet("/health")
      .then(() => setStatus("online"))
      .catch(() => setStatus("offline"));
  }, []);

  return (
    <div style={{ padding: 40 }}>
      <h1>SafeHaven HR & Compliance AI</h1>
      <p>
        Backend:{" "}
        <strong style={{ color: status === "online" ? "green" : "crimson" }}>
          {status === "online" ? "Backend connected" : status}
        </strong>
      </p>
    </div>
  );
}