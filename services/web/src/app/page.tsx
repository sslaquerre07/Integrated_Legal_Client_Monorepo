"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, type SubmitEvent } from "react";
import { Box, Button, TextField, Typography } from "@mui/material";
import {
  useLoginMutation,
  useRegisterMutation,
} from "$src/store/authApi/authApiSlice";
import { messages } from "$src/i18n/messages";

const inputStyles = {
  width: "100%",
  "& .MuiOutlinedInput-root": {
    borderRadius: 1.5,
    bgcolor: "#3a5261",
    color: "#fff",
  },
  "& .MuiOutlinedInput-input": {
    px: 1.5,
    py: 1,
    fontSize: 14,
  },
};

export default function LoginPage() {
  const router = useRouter();
  const [isSigningUp, setIsSigningUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [login, { isLoading: isLoggingIn }] = useLoginMutation();
  const [register, { isLoading: isRegistering }] = useRegisterMutation();
  const isSubmitting = isLoggingIn || isRegistering;

  const handleSubmit = async (event: SubmitEvent) => {
    event.preventDefault();
    setFormError(null);

    try {
      if (isSigningUp) {
        await register({ email, password }).unwrap();
        router.replace("/verify-email");
        return;
      } else {
        await login({ email, password }).unwrap();
      }

      router.replace("/project");
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "status" in error &&
        error.status === 403
      ) {
        router.replace("/verify-email");
        return;
      }

      setFormError(
        isSigningUp
          ? messages.LoginPage.errors.signUp
          : messages.LoginPage.errors.logIn,
      );
    }
  };

  const toggleMode = () => {
    setFormError(null);
    setIsSigningUp((current) => !current);
  };

  return (
    <Box
      component="main"
      sx={{
        display: "flex",
        minHeight: "100vh",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "#2d3f4b",
        px: 2.5,
        py: 6,
        color: "#e7edf0",
      }}
    >
      <Box
        sx={{
          display: "flex",
          width: "100%",
          maxWidth: 280,
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <Box
          sx={{
            mb: 4.5,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Image
            src="/logo.png"
            alt={messages.LoginPage.logoAlt}
            width={150}
            height={150}
            priority
          />
          <Typography
            component="div"
            sx={{
              ml: 0.5,
              fontSize: 32,
              fontWeight: 200,
              color: "#aebcc3",
            }}
          >
            <Typography component="div" sx={{ font: "inherit" }}>
              {messages.LoginPage.brand.legal}
            </Typography>
            <Typography component="div" sx={{ font: "inherit" }}>
              {messages.LoginPage.brand.portal}
            </Typography>
          </Typography>
        </Box>

        <Box
          component="form"
          sx={{ width: "100%", fontSize: 12 }}
          onSubmit={handleSubmit}
        >
          <Typography component="label" sx={{ mb: 0.5, display: "block" }} htmlFor="email">
            {messages.LoginPage.email.label}
          </Typography>
          <TextField
            autoComplete="email"
            id="email"
            name="email"
            onChange={(event) => setEmail(event.target.value)}
            placeholder={messages.LoginPage.email.placeholder}
            required
            type="email"
            value={email}
            sx={{ ...inputStyles, mb: 1.5 }}
          />

          <Typography component="label" sx={{ mb: 0.5, display: "block" }} htmlFor="password">
            {messages.LoginPage.password.label}
          </Typography>
          <TextField
            autoComplete={isSigningUp ? "new-password" : "current-password"}
            id="password"
            name="password"
            onChange={(event) => setPassword(event.target.value)}
            placeholder={messages.LoginPage.password.placeholder}
            required
            type="password"
            value={password}
            variant="outlined"
            sx={{ ...inputStyles, mb: 2.5 }}
          />

          {formError && (
            <Typography
              component="p"
              sx={{ mb: 1.5, fontSize: 14, color: "#ffb4ab" }}
              role="alert"
            >
              {formError}
            </Typography>
          )}

          <Button
            disabled={isSubmitting}
            type="submit"
            sx={{
              width: "100%",
              borderRadius: 1.5,
              bgcolor: "#101827",
              color: "#2dd4bf",
              fontWeight: 700,
              transition: "background-color 150ms",
              "&:hover": { bgcolor: "#172235" },
              "&:focus-visible": {
                outline: "2px solid #2dd4bf",
                outlineOffset: 2,
              },
              "&.Mui-disabled": { cursor: "wait", opacity: 0.7, color: "#2dd4bf" },
            }}
          >
            {isSubmitting
              ? messages.LoginPage.actions.submitting
              : isSigningUp
                ? messages.LoginPage.actions.signUp
                : messages.LoginPage.actions.logIn}
          </Button>
        </Box>

        <Typography
          component="p"
          sx={{
            mt: 2.5,
            textAlign: "center",
            color: "#b8c5cb",
          }}
        >
          {isSigningUp
            ? messages.LoginPage.accountPrompt.existingAccount
            : messages.LoginPage.accountPrompt.newAccount}{" "}
          <Button
            onClick={toggleMode}
            type="button"
            sx={{
              minWidth: 0,
              p: 0,
              fontFamily: "inherit",
              fontSize: "inherit",
              lineHeight: "inherit",
              textTransform: "none",
              color: "#2dd4bf",
              textDecoration: "none",
              textUnderlineOffset: 4,
              "&:hover": { bgcolor: "transparent", textDecoration: "underline" },
            }}
          >
            {isSigningUp
              ? messages.LoginPage.actions.logIn
              : messages.LoginPage.actions.signUp}
          </Button>
        </Typography>
      </Box>
    </Box>
  );
}
