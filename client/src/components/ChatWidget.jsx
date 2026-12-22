import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { getBranchCookie } from "../lib/branchCookie";

// Customer chat bubble (Chatwoot). It only turns on when both values are set
// in client/.env, so the site works exactly as before without them.
const CHAT_URL = (import.meta.env.VITE_CHATWOOT_URL || "").replace(/\/$/, "");
const CHAT_TOKEN = import.meta.env.VITE_CHATWOOT_TOKEN || "";

// Who the chat on this browser belongs to: "guest" or "customer:<id>"
const IDENTITY_KEY = "ono_chat_identity";

function remembered() {
  try {
    return localStorage.getItem(IDENTITY_KEY);
  } catch {
    return null;
  }
}
function remember(who) {
  try {
    localStorage.setItem(IDENTITY_KEY, who);
  } catch {
    // private mode: the chat still works, it just can't remember who it was for
  }
}

// Only call this once Chatwoot says it is ready, because the bubble does not exist before that
function setBubble(show) {
  window.$chatwoot.toggleBubbleVisibility(show ? "show" : "hide");
}

// Tells Chatwoot (and through it the bot) which branch the visitor picked and, when signed in,
// their name and phone, so the bot can offer them first instead of asking again.
function sendDetails(customer) {
  const chat = window.$chatwoot;
  if (!chat) return;
  const details = {};
  const branch = getBranchCookie();
  if (branch) details.ono_branch = branch;
  if (customer) {
    if (customer.name) details.ono_name = customer.name;
    if (customer.phone) details.ono_phone = customer.phone;
  }
  if (Object.keys(details).length === 0) return;
  try {
    chat.setCustomAttributes(details);
  } catch {
    // the chat window is still loading; it is sent again when the chat is opened
  }
}

export default function ChatWidget() {
  const { pathname } = useLocation();
  // The address bar may say /ADMIN, and the router accepts that, so compare in lower case
  const onAdmin = pathname.toLowerCase().startsWith("/admin");
  const ready = useRef(false);
  const [chatReady, setChatReady] = useState(false);

  const customer = useAuthStore((state) => state.customer);
  const authStatus = useAuthStore((state) => state.status);
  const loadCustomer = useAuthStore((state) => state.load);
  const customerRef = useRef(customer);
  customerRef.current = customer;

  // Find out who is signed in, even on pages that don't need a login
  useEffect(() => {
    if (authStatus === "loading") loadCustomer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load the chat script once, after the page has settled, so the menu loads as fast as before
  useEffect(() => {
    if (!CHAT_URL || !CHAT_TOKEN || window.chatwootSDK || document.getElementById("chatwoot-sdk")) {
      return;
    }
    function load() {
      // Left side, because the "back to top" button sits on the right
      window.chatwootSettings = { position: "left", type: "standard", launcherTitle: "Chat with ONO" };
      const script = document.createElement("script");
      script.id = "chatwoot-sdk";
      script.src = `${CHAT_URL}/packs/js/sdk.js`;
      script.async = true;
      script.onload = () => {
        window.chatwootSDK.run({ websiteToken: CHAT_TOKEN, baseUrl: CHAT_URL });
      };
      document.body.appendChild(script);
    }
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 2000));
    idle(load, { timeout: 4000 });
  }, []);

  // Customers see the bubble; staff pages (admin) do not
  useEffect(() => {
    // On staff pages the chat window is closed as well as the bubble hidden, so a customer's
    // conversation never stays on screen in the admin area
    function apply() {
      if (onAdmin) {
        try {
          window.$chatwoot.toggle("close");
        } catch {
          // ignore
        }
      }
      setBubble(!onAdmin);
    }
    if (ready.current) apply();
    function onReady() {
      ready.current = true;
      setChatReady(true);
      apply();
    }
    window.addEventListener("chatwoot:ready", onReady);
    return () => window.removeEventListener("chatwoot:ready", onReady);
  }, [onAdmin]);

  // Keep the chat in step with who is signed in. When the person changes (log out, log in as
  // someone else), the old chat is wiped so the next person never sees someone else's messages.
  useEffect(() => {
    if (!chatReady || authStatus !== "ready") return;
    const chat = window.$chatwoot;
    const who = customer ? `customer:${customer._id}` : "guest";
    const before = remembered();
    if (before !== who) {
      // A first-time guest has nothing to wipe. Anyone else might be looking at a leftover chat.
      if (before !== null || customer) {
        try {
          chat.reset();
        } catch {
          // ignore: the details below still go out
        }
      }
      remember(who);
      if (customer) {
        try {
          chat.setUser(`ono-${customer._id}`, { name: customer.name });
        } catch {
          // ignore
        }
      }
      // The chat window reloads after a reset, so send the details again once it is back
      setTimeout(() => sendDetails(customerRef.current), 1500);
      setTimeout(() => sendDetails(customerRef.current), 4000);
    }
    sendDetails(customer);
  }, [chatReady, authStatus, customer]);

  // The branch can change while browsing, so send it again when the page changes and
  // whenever the chat opens (that is before the first message is typed)
  useEffect(() => {
    if (chatReady) sendDetails(customerRef.current);
  }, [pathname, chatReady]);

  useEffect(() => {
    const push = () => sendDetails(customerRef.current);
    window.addEventListener("chatwoot:open", push);
    window.addEventListener("chatwoot:on-start-conversation", push);
    return () => {
      window.removeEventListener("chatwoot:open", push);
      window.removeEventListener("chatwoot:on-start-conversation", push);
    };
  }, []);

  return null;
}
