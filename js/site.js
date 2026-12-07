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
    { id: "val-ssv2", key: "0xa347eb5761942e31496258cc676c755b0c4300bdb4b197b8511e780d04f6514fed10df0bf401608e29c7c65e9480420e" },
    { id: "val-ssv3", key: "0x813675ee256700559443591c3f26634aaa370e5790a5b6bfacd7d17212cac9c77434cc91a8cd59c8fb9c52beb38a6526" }
  ];

  function fmtBalance(gwei) {
    var eth = gwei / 1e9;
    return eth.toFixed(6).replace(/0+$/, "").replace(/\.$/, "") + " ETH";
  }

  function setPill(el, text, cls) {
    el.textContent = text;
    el.className = "pill " + cls;
  }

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

  renderRepos();
  loadValidators();
})();
