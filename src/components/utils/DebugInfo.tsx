"use client";

import React, { useEffect, useState } from "react";

export default function DebugInfo() {
  const [debugInfo, setDebugInfo] = useState<any>({});

  useEffect(() => {
    setDebugInfo({
      NEXT_PUBLIC_ADMIN_MODE: process.env.NEXT_PUBLIC_ADMIN_MODE,
      NODE_ENV: process.env.NODE_ENV,
      window: typeof window !== "undefined" ? "defined" : "undefined",
      netlifyIdentity:
        typeof window !== "undefined" && window.netlifyIdentity
          ? "loaded"
          : "not loaded",
    });
  }, []);

  return (
    <div className="fixed bottom-20 left-4 z-50 bg-white p-4 rounded shadow-lg border text-xs">
      <h3 className="font-bold mb-2">Debug Info:</h3>
      <pre>{JSON.stringify(debugInfo, null, 2)}</pre>
    </div>
  );
}
