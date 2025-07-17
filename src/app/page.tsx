"use client";

import AdminWrapper from "@/components/admin/AdminWrapper";
import PageContent from "@/components/layout/PageContent";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiLock,
  FiEye,
  FiEyeOff,
  FiArrowRight,
  FiShield,
  FiX,
  FiLogOut,
} from "react-icons/fi";
import { withTRPCWrapper } from "@/trpc/client";
const adminMode = process.env.NEXT_PUBLIC_ADMIN_MODE === "true";
const adminPassword = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || "";

const AdminPanel = () => {
  const [authorized, setAuthorized] = useState(false);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleAuth(e);
    }
  };

  useEffect(() => {
    const savedAuth = sessionStorage.getItem("admin-authorized");
    if (savedAuth === "true") {
      setAuthorized(true);
    }
  }, []);

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    setTimeout(() => {
      if (input === adminPassword) {
        setAuthorized(true);
        sessionStorage.setItem("admin-authorized", "true"); // Sauvegarde session
        setError("");
      } else {
        setError("Mot de passe incorrect");
        document
          .getElementById("password-input")
          ?.animate(
            [
              { transform: "translateX(0)" },
              { transform: "translateX(-8px)" },
              { transform: "translateX(8px)" },
              { transform: "translateX(0)" },
            ],
            { duration: 300 },
          );
      }
      setIsLoading(false);
    }, 800);
  };


  if (adminMode) {
    return (
      <AdminWrapper>
        <PageContent />
      </AdminWrapper>
    );
  }

  return <PageContent />;
};

export default withTRPCWrapper(AdminPanel);
