
/* ── Start Your Project modal — opened from the hero's "Get In Touch"/"Get a
   Quote", the final-cta section, and the mobile drawer's "Start a Project".
   Same Apps Script endpoint as the production site, so submissions here land
   in the same Sheet/inbox. ── */
(function(){
  const modal = document.getElementById("projectModal");
  const openBtns = [
    document.getElementById("openProjectModal"),
    document.getElementById("openProjectModal3"),
    document.getElementById("openProjectModal4"),
  ];
  const closeBtn = document.getElementById("closeModal");
  const submitBtn = document.getElementById("form-submit-btn");
  const formWrap = document.getElementById("modal-form-wrap");
  const successWrap = document.getElementById("modal-success");

  function openModal(){
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
    formWrap.style.display = "";
    successWrap.style.display = "none";
    submitBtn.disabled = false;
    submitBtn.textContent = "Submit →";
  }
  function closeModal(){
    modal.classList.remove("open");
    document.body.style.overflow = "";
  }

  openBtns.forEach(btn => btn && btn.addEventListener("click", openModal));
  closeBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", e => { if(e.target === modal) closeModal(); });
  document.addEventListener("keydown", e => { if(e.key === "Escape") closeModal(); });

  const mobModalBtn = document.getElementById("mob-open-modal");
  if(mobModalBtn) mobModalBtn.addEventListener("click", () => {
    if (typeof toggleMobileNav === "function") toggleMobileNav(false);
    openModal();
  });

  // Every other page's "Start a Project" / "Get In Touch" CTA is a plain
  // <a href="index.html#start-project">, since porting the whole modal+form
  // here would mean duplicating it on all 11 pages. Landing with that hash
  // opens this modal instead, so the cross-page CTA does the same thing as
  // the in-page one rather than just dropping the visitor at the top of
  // index.html. Deliberately not "#contact" (or any id that exists on this
  // page): if the hash matches a real element id, the browser's native
  // scroll-to-fragment can fire — sometimes only once async layout (WebGL
  // canvas sizing, webfonts) settles, i.e. *after* this script's own
  // scrollTo(0,0) below and after openModal() has already locked body
  // scroll. That leaves the jump queued, then it lands the instant the
  // modal closes and overflow is restored — snapping window.scrollY to
  // wherever that section sits (here, .final-cta near the bottom) just as
  // tick()'s isPastAiSystems check re-reads it, so it un-pins the AI
  // Systems canvas+copy anchored at that scroll position instead of their
  // real one, overlapping the final CTA and footer. Using a hash with no
  // matching id sidesteps the browser's fragment-scroll machinery entirely
  // instead of racing it.
  if (location.hash === "#start-project") {
    openModal();
    history.replaceState(null, "", location.pathname + location.search);
  }

  const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwaYaIOZhgwiOAE2OiZJqo5Kw9Mg0Ua6bzAths8Uu9gIFY-cTBvo0Z0JZLY5IjKZmjc/exec";

  submitBtn.addEventListener("click", async () => {
    const name     = document.getElementById("f-name").value.trim();
    const mobile   = document.getElementById("f-mobile").value.trim();
    const email    = document.getElementById("f-email").value.trim();
    const comments = document.getElementById("f-comments").value.trim();

    if (!name || !email) {
      alert("Please fill in at least your name and email.");
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Submitting…";

    try {
      const params = new URLSearchParams();
      params.append("fullName",    name);
      params.append("mobile",      mobile);
      params.append("email",       email);
      params.append("comments",    comments);
      params.append("timestamp",   new Date().toISOString());
      params.append("notifyEmail", "hello@heyzillion.com");

      await fetch(APPS_SCRIPT_URL, {
        method: "POST",
        mode:   "no-cors",
        body:   params
      });

      formWrap.style.display = "none";
      successWrap.style.display = "block";

      ["f-name","f-mobile","f-email","f-comments"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = "";
      });
    } catch(err) {
      submitBtn.disabled = false;
      submitBtn.textContent = "Submit →";
      alert("Something went wrong. Please try again or email us directly at hello@heyzillion.com");
    }
  });
})();
