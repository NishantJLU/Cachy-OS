document.addEventListener("DOMContentLoaded", () => {
  // --- 1. Theme Toggle ---
  const themeToggleBtn = document.getElementById("theme-toggle");
  const storedTheme = localStorage.getItem("theme") || "dark";

  if (storedTheme === "light") {
    document.body.setAttribute("data-theme", "light");
  }

  themeToggleBtn.addEventListener("click", () => {
    const currentTheme = document.body.getAttribute("data-theme");
    if (currentTheme === "light") {
      document.body.removeAttribute("data-theme");
      localStorage.setItem("theme", "dark");
    } else {
      document.body.setAttribute("data-theme", "light");
      localStorage.setItem("theme", "light");
    }
  });

  // --- 2. Generic Clipboard Utility ---
  const genericCopyBtns = document.querySelectorAll(".code-box .copy-btn");
  genericCopyBtns.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const codeBlock = btn.closest(".code-box").querySelector("code");
      const textToCopy = codeBlock.textContent.trim();
      const originalText = btn.textContent;

      try {
        await navigator.clipboard.writeText(textToCopy);
        btn.textContent = "Copied!";
        btn.style.color = "var(--accent-green)";
        
        setTimeout(() => {
          btn.textContent = originalText;
          btn.style.color = "";
        }, 1800);
      } catch (err) {
        console.error("Failed to copy text: ", err);
      }
    });
  });

  // --- 3. Dynamic Shell Syntax Highlighter ---
  const highlightShell = (code) => {
    // Escape HTML first to prevent injection and rendering bugs
    let html = code
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    const strings = [];
    const comments = [];

    // Extract strings first to prevent matching keywords or commands inside them
    html = html.replace(/("[^"\\]*(?:\\.[^"\\]*)*")/g, (match) => {
      strings.push(match);
      return `___STR_${strings.length - 1}___`;
    });

    // Extract comments to prevent matching keywords inside comments
    html = html.replace(/(#[^\n]*)/g, (match) => {
      comments.push(match);
      return `___COM_${comments.length - 1}___`;
    });

    // Highlight package managers
    html = html.replace(/\b(pacman|paccache)\b/g, '<span class="syntax-pkg">$1</span>');

    // Highlight system commands
    html = html.replace(/\b(sudo|systemctl|usermod|curl|tee|mkdir|export|newgrp|ollama)\b/g, '<span class="syntax-cmd">$1</span>');

    // Highlight environment variables
    html = html.replace(/(\$[A-Z_a-z0-9]+)/g, '<span class="syntax-var">$1</span>');

    // Restore comments wrapped in formatting tags
    html = html.replace(/___COM_(\d+)___/g, (match, index) => {
      return `<span class="syntax-comment">${comments[parseInt(index)]}</span>`;
    });

    // Restore strings wrapped in formatting tags
    html = html.replace(/___STR_(\d+)___/g, (match, index) => {
      return `<span class="syntax-string">${strings[parseInt(index)]}</span>`;
    });

    return html;
  };

  // --- 4. Interactive System Configurator ---
  const gpuInputs = document.querySelectorAll('input[name="gpu"]');
  const cpuInputs = document.querySelectorAll('input[name="cpu"]');
  const workloadInputs = document.querySelectorAll('input[name="workload"]');
  
  const metricLatency = document.getElementById("metric-latency");
  const metricPerf = document.getElementById("metric-perf");
  const configCode = document.getElementById("config-code");
  const configNotes = document.getElementById("config-notes");
  const configCopyBtn = document.getElementById("config-copy-btn");

  const updateConfigurator = () => {
    const gpu = document.querySelector('input[name="gpu"]:checked').value;
    const cpu = document.querySelector('input[name="cpu"]:checked').value;
    const workload = document.querySelector('input[name="workload"]:checked').value;

    let latencyBoost = -10;
    let throughputBoost = 8;
    let explanationText = "";
    let scriptOutput = "";

    // 1. Calculate Metrics
    if (cpu === "v4") {
      latencyBoost -= 5;
      throughputBoost += 8;
    }
    if (gpu === "nvidia") {
      latencyBoost -= 8;
      throughputBoost += 15;
    } else if (gpu === "amd") {
      latencyBoost -= 6;
      throughputBoost += 12;
    } else if (gpu === "intel") {
      latencyBoost -= 3;
      throughputBoost += 4;
    }

    if (workload === "ai") {
      throughputBoost += 5;
    } else if (workload === "gaming") {
      latencyBoost -= 3;
    }

    metricLatency.textContent = `${latencyBoost}%`;
    metricPerf.textContent = `+${throughputBoost}%`;

    // 2. Generate script text
    scriptOutput += `#!/usr/bin/env bash\n# Custom optimization profile: CPU=x86-64-${cpu.toUpperCase()} | GPU=${gpu.toUpperCase()} | Task=${workload.toUpperCase()}\n\n`;
    scriptOutput += `# 1. Perform optimized system update\nsudo pacman -Syu --noconfirm\n\n`;

    let ollamaPkg = "ollama";
    if (gpu === "nvidia") {
      ollamaPkg = "ollama-cuda";
      explanationText = "Configures NVIDIA CUDA libraries directly, offloading matrix weights to VRAM channels. Core GPU acceleration is active.";
    } else if (gpu === "amd") {
      ollamaPkg = "ollama-rocm";
      explanationText = "Configures AMD ROCm compute runtimes. Note: Consumer GPUs may require environmental overrides.";
    } else if (gpu === "intel") {
      ollamaPkg = "ollama-vulkan";
      explanationText = "Configures Vulkan API libraries for Intel Graphics. Enables VA-API video layers.";
    } else {
      explanationText = "Executes LLM tensor operations on CPU instructions using optimized AVX compiler flags.";
    }

    scriptOutput += `# 2. Install dependencies and specific Ollama build\n`;
    scriptOutput += `sudo pacman -S --needed --noconfirm base-devel git curl ripgrep ${ollamaPkg}\n\n`;
    scriptOutput += `# 3. Configure hardware access group arrays\nsudo usermod -aG video,render $USER\n\n`;

    if (gpu === "amd") {
      scriptOutput += `# 4. Generate systemd environmental overrides for ROCm\n`;
      scriptOutput += `sudo mkdir -p /etc/systemd/system/ollama.service.d/\n`;
      scriptOutput += `echo -e "[Service]\\nEnvironment=\\"HSA_OVERRIDE_GFX_VERSION=10.3.0\\"" | sudo tee /etc/systemd/system/ollama.service.d/override.conf\n`;
      scriptOutput += `sudo systemctl daemon-reload\n\n`;
    } else if (workload === "ai" && gpu === "nvidia") {
      scriptOutput += `# 4. Configure systemd concurrency and Flash Attention overrides\n`;
      scriptOutput += `sudo mkdir -p /etc/systemd/system/ollama.service.d/\n`;
      scriptOutput += `echo -e "[Service]\\nEnvironment=\\"OLLAMA_FLASH_ATTENTION=1\\"\\nEnvironment=\\"OLLAMA_NUM_PARALLEL=2\\"" | sudo tee /etc/systemd/system/ollama.service.d/override.conf\n`;
      scriptOutput += `sudo systemctl daemon-reload\n\n`;
    }

    scriptOutput += `# 5. Activate Ollama runtime service\n`;
    scriptOutput += `sudo systemctl enable --now ollama.service\n\n`;

    if (workload === "gaming") {
      scriptOutput += `# 6. Install low-latency gaming engine layers\n`;
      scriptOutput += `sudo pacman -S --needed --noconfirm proton-cachyos gamemode mangohud\n\n`;
    }

    scriptOutput += `# 7. Fetch local model and install Nous Hermes Agent\n`;
    scriptOutput += `ollama pull hermes3:8b\n`;
    scriptOutput += `curl -fsSL https://hermes-agent.nousresearch.com/install.sh | bash\n`;
    scriptOutput += `export PATH="$HOME/.local/bin:$PATH"\n`;

    // Write syntax-highlighted code output
    configCode.innerHTML = highlightShell(scriptOutput);
    configNotes.innerHTML = `<strong>Optimization Notice:</strong> ${explanationText} Compiled targeting <code>x86-64-${cpu}</code> optimizations.`;
  };

  // Wire up listeners
  [gpuInputs, cpuInputs, workloadInputs].forEach((inputGroup) => {
    inputGroup.forEach((input) => {
      input.addEventListener("change", updateConfigurator);
    });
  });

  updateConfigurator();

  // Copy Configurator Script
  configCopyBtn.addEventListener("click", async () => {
    // configCode.textContent maps raw code text without html tags
    const textToCopy = configCode.textContent.trim();
    const originalText = configCopyBtn.textContent;

    try {
      await navigator.clipboard.writeText(textToCopy);
      configCopyBtn.textContent = "Copied!";
      configCopyBtn.style.color = "var(--accent-green)";
      
      setTimeout(() => {
        configCopyBtn.textContent = originalText;
        configCopyBtn.style.color = "";
      }, 1800);
    } catch (err) {
      console.error("Failed to copy configurator script: ", err);
    }
  });

  // --- 5. FAQ Accordion ---
  const faqBlocks = document.querySelectorAll(".faq-block");

  faqBlocks.forEach((block) => {
    const trigger = block.querySelector(".faq-trigger");
    const body = block.querySelector(".faq-body");

    trigger.addEventListener("click", () => {
      const isActive = block.classList.contains("active");

      faqBlocks.forEach((b) => {
        b.classList.remove("active");
        b.querySelector(".faq-body").style.maxHeight = null;
      });

      if (!isActive) {
        block.classList.add("active");
        body.style.maxHeight = body.scrollHeight + "px";
      } else {
        block.classList.remove("active");
        body.style.maxHeight = null;
      }
    });
  });

  // --- 6. Scroll Spy (Active Sidebar Link Highlighting) ---
  const sections = document.querySelectorAll(".content-section");
  const sidebarLinks = document.querySelectorAll(".sidebar-link");

  const onScroll = () => {
    let scrollPos = window.scrollY || document.documentElement.scrollTop;
    
    // Add offset for the header height
    scrollPos += 140;

    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute("id");

      if (scrollPos >= top && scrollPos < top + height) {
        sidebarLinks.forEach((link) => {
          link.classList.remove("active");
          if (link.getAttribute("href") === `#${id}`) {
            link.classList.add("active");
          }
        });
      }
    });
  };

  window.addEventListener("scroll", onScroll);
  onScroll();
});
