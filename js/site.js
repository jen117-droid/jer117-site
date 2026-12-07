// Live validator status + repo list for the portfolio page.
//
// Validator status is read from the Ethereum beacon chain directly. The public
// node sends `access-control-allow-origin: *`, so this works from a static
// page with no backend and no API key.
//
// If the fetch fails the page still renders: the baked-in figures from the
// deployment stay visible and the status pill says the data is stale.

(function () {
  "use strict";

  var BEACON = "https://ethereum-beacon-api.publicnode.com/eth/v1/beacon/states/head/validators/";

  var VALIDATORS = [
    { id: "val-csm", key: "0xb58e180e2946da6c556f285b56b0705e29c388c3ebebac867a4c97d64c57d70000953f10524044d8bfc39702fb9cd269" },
    { id: "val-ssv1", key: "0xb0d830c0ba936350d92a5439188451d025c640bf7ab6d0a2887473b6101ccef7f6f9f62df09a314ddea4fa6c8f36886f" },
    { id: "val-ssv2", key: "0xab1b3169b7e92b1950b6c886cfb106fa2bacc70b79c7ef71df858ca9cb4259e2a87d76177328847b2dd41b4f71c0c755" },
    { id: "val-ssv3", key: "0xa5cb3d172fb5fa7802c8bdbff0223d91140566e56680ec98fda0213f0ae72e6cc33772ed135c23a71755809b95abedf0" },
    { id: "val-ssv4", key: "0x8aebe95d1996aa6e6612cd69bd32b3b91a913190e443fa91d7e611ce97f8d8a9878824abff66c5cc54d00ec423a1a794" },
    { id: "val-ssv5", key: "0xa8b3afdc94f4d95a0843fde7230a3b431aab0b203d59eca0d7e03660f2b5eed14aa96df564c968098839471234d31bd9" },
    { id: "val-ssv6", key: "0x813675ee256700559443591c3f26634aaa370e5790a5b6bfacd7d17212cac9c77434cc91a8cd59c8fb9c52beb38a6526" },
    { id: "val-ssv7", key: "0xa347eb5761942e31496258cc676c755b0c4300bdb4b197b8511e780d04f6514fed10df0bf401608e29c7c65e9480420e" },
    { id: "val-ssv8", key: "0xa01399a504facceef7b079984ba0eace5ee136ddb77e0535c4db109cd8bf0b7bbcaaca32365e1e55dc2e12d29cd27f16" },
    { id: "val-ssv9", key: "0xb68110287f1d20bb9ff5f56a1c8a8c6049152fc00cc0bc0c36309cfa008655a68737ca5fc99cb028061d61a07cb0d5a6" },
    { id: "val-ssv10", key: "0xa48a0990558e25e8b280efa0009078e5a0ebe5bd65bdcb63052d33de6178a96696d6efec2598626c334e464b937a0f63" }
  ];

  function fmtBalance(gwei) {
    var eth = gwei / 1e9;
    return eth.toFixed(6).replace(/0+$/, "").replace(/\.$/, "") + " ETH";
  }

  function setPill(el, text, cls) {
    if (!el) return;
    el.textContent = text;
    el.className = "pill " + cls;
  }

  // Live totals across every validator, so the hero figures are not baked in.
  var TOTALS = { live: 0, slashed: 0, balance: 0, seen: 0 };

  function paint(entry, data) {
    var card = document.getElementById(entry.id);
    if (!card) return;

    var pill = card.querySelector(".pill");
    var balEl = card.querySelector("[data-balance]");
    var slashEl = card.querySelector("[data-slashed]");

    if (!data || !data.data) {
      setPill(pill, "stale", "muted");
      if (balEl) balEl.textContent = "unavailable";
      if (slashEl) slashEl.textContent = "unavailable";
      return;
    }

    var v = data.data.validator;
    var active = data.data.status === "active_ongoing";

    if (active) {
      setPill(pill, "live", "live");
    } else if (data.data.status.indexOf("pending") === 0) {
      setPill(pill, "pending", "pending");
    } else {
      setPill(pill, data.data.status.replace(/_/g, " "), "info");
    }

    if (balEl) balEl.textContent = fmtBalance(Number(data.data.balance));
    if (slashEl) {
      slashEl.textContent = v.slashed ? "YES" : "no";
      slashEl.className = "num " + (v.slashed ? "" : "green");
    }

    TOTALS.seen += 1;
    if (active) TOTALS.live += 1;
    if (v.slashed) TOTALS.slashed += 1;
    TOTALS.balance += Number(data.data.balance) / 1e9;

    if (TOTALS.seen === VALIDATORS.length) paintTotals();
  }

  function paintTotals() {
    var countEl = document.getElementById("s-valcount");
    if (countEl) countEl.textContent = String(TOTALS.live);

    var stakeEl = document.getElementById("s-stake");
    if (stakeEl) stakeEl.textContent = TOTALS.balance.toFixed(2);

    var subEl = document.getElementById("s-stakesub");
    if (subEl) {
      subEl.textContent = TOTALS.slashed === 0
        ? "across CSM and SSV, none slashed"
        : "across CSM and SSV, " + TOTALS.slashed + " slashed";
    }

    // The SSV summary card covers ten validators, so its slashing figure is
    // aggregated across the fleet rather than read off a single validator.
    var ssvSlash = document.getElementById("ssv-slashed");
    if (ssvSlash) {
      ssvSlash.textContent = TOTALS.slashed === 0 ? "no" : TOTALS.slashed + " YES";
      ssvSlash.className = "num " + (TOTALS.slashed === 0 ? "green" : "");
    }
  }

  function loadValidators() {
    VALIDATORS.forEach(function (entry) {
      fetch(BEACON + entry.key)
        .then(function (r) { return r.json(); })
        .then(function (data) { paint(entry, data); })
        .catch(function () {
          var card = document.getElementById(entry.id);
          if (card) setPill(card.querySelector(".pill"), "stale", "muted");
        });
    });
  }

  // ---- repo list -------------------------------------------------------

  var REPOS = [
    ["hermes-skills", "Python", "Agent skill library and tooling for dev infrastructure and personal workflows."],
    ["ansible-eth-staking", "Python", "Ansible role for eth home stakers."],
    ["docker-eth2-lighthouse", "Dockerfile", "Eth2 consensus client lighthouse."],
    ["docker-eth-nethermind", "Dockerfile", "Ethereum (Nethermind) Docker container."],
    ["ansible-aztec", "JavaScript", "Ansible role for aztec home stakers."],
    ["aztec-collector", "Go", "Collector in go lang to monitor aztec sequencers."],
    ["docker-aztec", "Dockerfile", "Docker image for aztec to build locally for arm."],
    ["ansible-exocore", "Jinja", "Ansible role for exocore."],
    ["Docker-exocore", "Dockerfile", "Docker image for exocore."],
    ["ansible-babylon", "Jinja", "Ansible role to manage a babylon node."],
    ["docker-babylon", "Dockerfile", "Docker image for the Babylon chain in cosmos."],
    ["docker-symbiotic", "Dockerfile", "Symbiotic is a shared security protocol."],
    ["finality-provider", "Dockerfile", "Image for the babylon finality provider."],
    ["eth-peer-manager", "Go", "Sidecar service using the admin namespace api to check peer availability."],
    ["eth-ansible-apisix-etcd-arm", "Shell", "Ansible role for apisix built for arm."],
    ["ansible-elixir", "Shell", "Ansible role for elixir nodes."],
    ["ansible-osmosis", "Jinja", "Ansible role for an osmosis validator."],
    ["ansible-zetachain", "Jinja", "Ansible role to manage my zetachain validator."],
    ["docker-zetachain", "Dockerfile", "Docker image to run zeta node binary."],
    ["docker-cascadia", "Dockerfile", "Docker image for the cascadia chain in cosmos."],
    ["docker-dydx", "Dockerfile", "Builds Docker images for dYdX."],
    ["tendermint-keygen", "Go", "Docker image to generate priv_validator_keys.json for cosmos nodes."],
    ["ColourCalendar", "HTML", "A simple calendar to visualise days at a location better."],
    ["KillarneyLabsWebsite", "CSS", "Website for killarney labs demo."]
  ];

  function renderRepos() {
    var list = document.getElementById("repo-list");
    if (!list) return;

    REPOS.forEach(function (r) {
      var a = document.createElement("a");
      a.className = "repo";
      a.href = "https://github.com/jer117/" + r[0];
      a.rel = "noopener";

      var left = document.createElement("div");
      var name = document.createElement("div");
      name.className = "rname";
      name.textContent = r[0];
      var desc = document.createElement("div");
      desc.className = "rdesc";
      desc.textContent = r[2];
      left.appendChild(name);
      left.appendChild(desc);

      var right = document.createElement("div");
      right.className = "rmeta";
      var lang = document.createElement("span");
      lang.className = "lang";
      lang.textContent = r[1];
      right.appendChild(lang);

      a.appendChild(left);
      a.appendChild(right);
      list.appendChild(a);
    });
  }

  // ---- clickjacking ----------------------------------------------------
  //
  // GitHub Pages cannot set an X-Frame-Options response header, and the CSP
  // `frame-ancestors` directive is ignored when the policy is delivered via
  // <meta http-equiv> (CSP3 6.7.3.1). This is the remaining mitigation: refuse
  // to render inside a cross-origin frame.
  function blockFraming() {
    if (window.top === window.self) return;
    try {
      if (window.top.location.hostname === window.location.hostname) return;
    } catch (e) {
      // Cross-origin parent: we are being framed by a different site.
    }
    document.documentElement.textContent = "";
    document.documentElement.appendChild(
      document.createTextNode("This page refuses to render inside a frame.")
    );
  }

  blockFraming();
  window.addEventListener("message", function (e) {
    if (e.data === "hermes-frame-check") blockFraming();
  });

  renderRepos();
  loadValidators();
})();
