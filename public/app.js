(() => {
  const $ = (id) => document.getElementById(id);
  const message = (value) => { const el = $("message"); if (el) el.textContent = value || ""; };
  function init() {
    const required = ["signinTab","signupTab","authForm","name","email","password","submitBtn","google","facebook","account","accountInfo","signout","message"];
    if (required.some(id => !$(id))) return;
    if (!window.supabase || typeof window.supabase.createClient !== "function") {
      message("Sign-in could not load. Please refresh the page and try again.");
      return;
    }
    const client = window.supabase.createClient(
      "https://hftgfldqmpnutxbcmfpd.supabase.co",
      "sb_publishable_MZYXksF_PO2r5BjW0yZVgQ_sePXfHPc"
    );
    let signup = false;
    const setMode = () => {
      $("name").parentElement.style.display = signup ? "block" : "none";
      $("submitBtn").textContent = signup ? "Create account" : "Sign in";
      $("signinTab").classList.toggle("active", !signup);
      $("signupTab").classList.toggle("active", signup);
    };
    $("signinTab").addEventListener("click", () => { signup = false; setMode(); message(""); });
    $("signupTab").addEventListener("click", () => { signup = true; setMode(); message(""); });

    $("authForm").addEventListener("submit", async (event) => {
      event.preventDefault();
      message("Working…");
      $("submitBtn").disabled = true;
      try {
        const email = $("email").value.trim();
        const password = $("password").value;
        const result = signup
          ? await client.auth.signUp({ email, password, options: { data: { display_name: $("name").value.trim() } } })
          : await client.auth.signInWithPassword({ email, password });
        if (result.error) message(result.error.message);
        else if (signup) message("Account created! Check your email if verification is required, then sign in.");
        else message("Signed in.");
      } catch (error) {
        message(error?.message || "Sign-in failed. Please try again.");
      } finally {
        $("submitBtn").disabled = false;
      }
    });

    async function oauth(provider) {
      const button = provider === "google" ? $("google") : $("facebook");
      button.disabled = true;
      message("Connecting to " + (provider === "google" ? "Google" : "Facebook") + "…");
      try {
        const { error } = await client.auth.signInWithOAuth({
          provider,
          options: { redirectTo: window.location.origin + "/" }
        });
        if (error) message(error.message);
      } catch (error) {
        message(error?.message || "Could not start " + provider + " sign-in.");
      } finally {
        button.disabled = false;
      }
    }
    $("google").addEventListener("click", () => oauth("google"));
    $("facebook").addEventListener("click", () => oauth("facebook"));
    $("signout").addEventListener("click", async () => {
      const { error } = await client.auth.signOut();
      if (error) message(error.message);
    });

    async function render(user) {
      if (!user) {
        $("authForm").classList.remove("hidden");
        document.querySelector(".tabs")?.classList.remove("hidden");
        document.querySelector(".oauth")?.classList.remove("hidden");
        document.querySelector(".or")?.classList.remove("hidden");
        $("account").classList.add("hidden");
        return;
      }
      $("authForm").classList.add("hidden");
      document.querySelector(".tabs")?.classList.add("hidden");
      document.querySelector(".oauth")?.classList.add("hidden");
      document.querySelector(".or")?.classList.add("hidden");
      $("account").classList.remove("hidden");
      $("accountInfo").textContent = "Loading your Robotz Member Number…";
      const { data, error } = await client.from("profiles")
        .select("member_number,display_name").eq("id", user.id).single();
      if (error) {
        $("accountInfo").textContent = (user.email || "Signed in") + " · Member number unavailable. Refresh shortly.";
      } else {
        $("accountInfo").replaceChildren();
        const name = document.createElement("div");
        name.textContent = data.display_name || user.user_metadata?.display_name || user.email || "Robotz member";
        const number = document.createElement("div");
        number.className = "member-number";
        number.textContent = "ROBOTZ MEMBER #" + data.member_number;
        $("accountInfo").append(name, number);
      }
      message("");
    }
    client.auth.onAuthStateChange((_event, session) => { void render(session?.user || null); });
    client.auth.getSession().then(({ data }) => render(data.session?.user || null))
      .catch(error => message(error?.message || "Could not load your session."));
    setMode();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();