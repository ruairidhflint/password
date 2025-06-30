interface PasswordOptions {
  length: number;
  includeUppercase: boolean;
  includeLowercase: boolean;
  includeNumbers: boolean;
  includeSymbols: boolean;
}

class PasswordGenerator {
  private options: PasswordOptions = {
    length: 24,
    includeUppercase: true,
    includeLowercase: true,
    includeNumbers: true,
    includeSymbols: true,
  };

  private readonly chars = {
    uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    lowercase: "abcdefghijklmnopqrstuvwxyz",
    numbers: "0123456789",
    symbols: "!@#$%^&*()_+-=[]{}|;:,.<>?",
  };

  constructor() {
    this.initializeUI();
    this.generatePassword();
  }

  private initializeUI(): void {
    const app = document.getElementById("app");
    if (!app) return;

    app.innerHTML = `
      <div class="container">
        <h1>Password Generator</h1>
        
        <div class="password-display">
          <input type="text" id="password" readonly>
          <button id="copy-btn" title="Copy to clipboard">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
            </svg>
          </button>
        </div>

        <div class="options">
          <div class="option-group">
            <label for="length">Length</label>
            <input type="range" id="length" min="16" max="128" value="24">
            <span id="length-value">24</span>
          </div>

          <div class="option-group">
            <label>
              <input type="checkbox" id="uppercase" checked>
              Uppercase letters
            </label>
          </div>

          <div class="option-group">
            <label>
              <input type="checkbox" id="lowercase" checked>
              Lowercase letters
            </label>
          </div>

          <div class="option-group">
            <label>
              <input type="checkbox" id="numbers" checked>
              Numbers
            </label>
          </div>

          <div class="option-group">
            <label>
              <input type="checkbox" id="symbols" checked>
              Symbols
            </label>
          </div>
        </div>

        <button id="generate-btn" class="generate-btn">Generate Password</button>
      </div>
    `;

    this.attachEventListeners();
  }

  private attachEventListeners(): void {
    const lengthSlider = document.getElementById("length") as HTMLInputElement;
    const lengthValue = document.getElementById("length-value");
    const generateBtn = document.getElementById("generate-btn");
    const copyBtn = document.getElementById("copy-btn");
    const checkboxes = ["uppercase", "lowercase", "numbers", "symbols"];

    lengthSlider?.addEventListener("input", (e) => {
      const target = e.target as HTMLInputElement;
      this.options.length = parseInt(target.value);
      if (lengthValue) lengthValue.textContent = target.value;
    });

    checkboxes.forEach((id) => {
      const checkbox = document.getElementById(id) as HTMLInputElement;
      checkbox?.addEventListener("change", (e) => {
        const target = e.target as HTMLInputElement;
        switch (id) {
          case "uppercase":
            this.options.includeUppercase = target.checked;
            break;
          case "lowercase":
            this.options.includeLowercase = target.checked;
            break;
          case "numbers":
            this.options.includeNumbers = target.checked;
            break;
          case "symbols":
            this.options.includeSymbols = target.checked;
            break;
        }
      });
    });

    generateBtn?.addEventListener("click", () => {
      this.generatePassword();
    });

    copyBtn?.addEventListener("click", () => {
      this.copyToClipboard();
    });

    const passwordInput = document.getElementById(
      "password"
    ) as HTMLInputElement;
    passwordInput?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        this.generatePassword();
      }
    });
  }

  private generatePassword(): void {
    const password = this.createPassword();
    const passwordInput = document.getElementById(
      "password"
    ) as HTMLInputElement;
    if (passwordInput) {
      passwordInput.value = password;
    }
  }

  private createPassword(): string {
    let availableChars = "";

    if (this.options.includeUppercase) availableChars += this.chars.uppercase;
    if (this.options.includeLowercase) availableChars += this.chars.lowercase;
    if (this.options.includeNumbers) availableChars += this.chars.numbers;
    if (this.options.includeSymbols) availableChars += this.chars.symbols;

    if (availableChars === "") {
      return "Please select at least one character type";
    }

    let password = "";
    const array = new Uint32Array(this.options.length);
    crypto.getRandomValues(array);

    for (let i = 0; i < this.options.length; i++) {
      password += availableChars[array[i] % availableChars.length];
    }

    return password;
  }

  private async copyToClipboard(): Promise<void> {
    const passwordInput = document.getElementById(
      "password"
    ) as HTMLInputElement;
    const copyBtn = document.getElementById("copy-btn");

    if (!passwordInput || !copyBtn) return;

    try {
      await navigator.clipboard.writeText(passwordInput.value);

      const originalText = copyBtn.innerHTML;
      copyBtn.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="20,6 9,17 4,12"></polyline>
        </svg>
      `;
      copyBtn.classList.add("copied");

      setTimeout(() => {
        copyBtn.innerHTML = originalText;
        copyBtn.classList.remove("copied");
      }, 1000);
    } catch (err) {
      console.error("Failed to copy password:", err);
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  new PasswordGenerator();
});
