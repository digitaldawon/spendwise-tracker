import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import useAuth from "../../hooks/useAuth";

let googleScriptPromise;
let googleInitialized = false;
let activeCallback = null;

function loadGoogleScript() {
  if (window.google?.accounts?.id) {
    return Promise.resolve();
  }

  if (!googleScriptPromise) {
    googleScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");

      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;

      script.onload = resolve;

      script.onerror = () => {
        script.remove();
        googleScriptPromise = null;

        reject(new Error("Unable to load Google Sign-In"));
      };

      document.head.appendChild(script);
    });
  }

  return googleScriptPromise;
}

export default function GoogleSignInButton({
  disabled = false,
  onBusyChange,
  onCredential,
  
}) {
  const buttonRef = useRef(null);
  const busyRef = useRef(false);
  const disabledRef = useRef(disabled);

  const credentialCallbackRef = useRef(onCredential);

useEffect(() => {
  credentialCallbackRef.current = onCredential;
}, [onCredential]);

  const navigate = useNavigate();
  const { googleLogin } = useAuth();
  const [error, setError] = useState("");

  useEffect(() => {
    disabledRef.current = disabled;
  }, [disabled]);

  useEffect(() => {
    let active = true;
    const container = buttonRef.current;

    const handleCredential = async (response) => {
      if (
        !active ||
        busyRef.current ||
        disabledRef.current ||
        !response.credential
      ) {
        return;
      }

      busyRef.current = true;
      onBusyChange?.(true);

      try {
      if (credentialCallbackRef.current) {
  // Account linking flow.
  const data = await credentialCallbackRef.current(
    response.credential
  );

  toast.success(data.message);
} else {
  // Normal Google sign-in flow.
  const data = await googleLogin(
    response.credential
  );

  toast.success(data.message);

  navigate("/dashboard", {
    replace: true,
  });
}
      } catch (err) {
        toast.error(
          err.response?.data?.message ||
          "Google sign-in failed. Please try again."
        );
      } finally {
        busyRef.current = false;

        if (active) {
          onBusyChange?.(false);
        }
      }
    };

    const initializeGoogle = async () => {
      try {
        await loadGoogleScript();

        if (!active || !container) return;

        const clientId =
          import.meta.env.VITE_GOOGLE_CLIENT_ID;

        if (!clientId) {
          setError("Google Client ID is missing.");
          return;
        }

        if (!googleInitialized) {
          window.google.accounts.id.initialize({
            client_id: clientId,
            callback: (response) => {
              activeCallback?.(response);
            },
            ux_mode: "popup",
            auto_select: false,
          });

          googleInitialized = true;
        }

        activeCallback = handleCredential;

        container.replaceChildren();

        window.google.accounts.id.renderButton(
          container,
          {
            theme: "outline",
            size: "large",
            type: "standard",
            shape: "rectangular",
            text: "continue_with",
            logo_alignment: "left",
            width: Math.min(
              container.clientWidth || 320,
              400
            ),
          }
        );
      } catch {
        if (active) {
          setError(
            "Unable to load Google Sign-In."
          );
        }
      }
    };

    initializeGoogle();

    return () => {
      active = false;

      if (activeCallback === handleCredential) {
        activeCallback = null;
      }

      container?.replaceChildren();
    };
  }, [googleLogin, navigate, onBusyChange]);

  return (
    <div className="w-full">
      <div
        className="my-6 flex items-center gap-4"
      >
        <div className="h-px flex-1 bg-slate-200" />

        <span className="text-sm text-slate-500">
          OR
        </span>

        <div className="h-px flex-1 bg-slate-200" />
      </div>

      <div
        ref={buttonRef}
        inert={disabled}
        className={`mx-auto w-full max-w-[400px] ${
          disabled
            ? "pointer-events-none opacity-50"
            : ""
        }`}
      />

      {error && (
        <p className="mt-3 text-center text-sm text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}