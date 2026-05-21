# Auto Importify Setup Guide (New PC)

Follow these steps to set up the Alibaba to Shopify automation bot on your new PC.

---

## Phase 1: Install Node.js, Git, & Clone Code
1. **Install Node.js:** Download and install [Node.js (LTS Version)](https://nodejs.org/) on your new PC.
2. **Install Git:** Download and install [Git](https://git-scm.com/) on your new PC.
3. **Clone the Repository:** Open a terminal on your new PC, navigate to the folder where you want your project, and run:
   ```bash
   git clone <YOUR_GITHUB_REPOSITORY_URL>
   ```

---

## Phase 2: Install Project Dependencies
Open your terminal (PowerShell, Command Prompt, or VS Code terminal) and run these commands to install node modules:

1. **For Backend:**
   ```powershell
   cd "backend"
   npm install
   ```
2. **For Frontend:**
   ```powershell
   cd "frontend"
   npm install
   ```

---

## Phase 3: Set up your OpenAI API Key
The AI description writer (`ai.js`) needs an OpenAI API key to run. You must set this in your Windows environment variables on the new PC:

1. Press `Win + S` and search for **"Edit the system environment variables"**.
2. Click **Environment Variables...** (at the bottom).
3. Under **User variables**, click **New...**:
   * **Variable name:** `OPENAI_API_KEY`
   * **Variable value:** *Your OpenAI API Key* (starts with `sk-proj-...`)
4. Click **OK** and restart any open terminal windows.

---

## Phase 4: Set up the Automated Chrome Browser
Playwright connects to an external Chrome window on port `9222`. 

1. **Create the Chrome Data Directory:** Create an empty folder at `C:\chrome-automation`.
2. **Launch Chrome in Debug Mode:** Open a Command Prompt window and run this command:
   ```cmd
   "C:\Program Files\Google\Chrome\Application\chrome.exe" --remote-debugging-port=9222 --user-data-dir="C:\chrome-automation"
   ```
   *(Keep this Chrome window open while running the bot!)*

---

## Phase 5: Load the Importify Extension & Log In
1. In your newly opened automated Chrome window, go to **`chrome://extensions/`**.
2. In the top-right corner, turn on **Developer mode**.
3. Click the **Load unpacked** button in the top-left.
4. Select your project's extension folder: **`Auto Importify/backend/importify-extension`**.
5. Manually log in to your **Alibaba** and **Shopify** accounts in this browser window.

---

## Phase 6: Start the Application!
Now, start your frontend and backend servers:

1. **Start the Backend:**
   * Open a terminal in `backend/` and run:
     ```bash
     npm start
     ```
     *(This runs the API server on `http://localhost:5000`)*

2. **Start the Frontend Dashboard:**
   * Open another terminal in `frontend/` and run:
     ```bash
     npm run dev
     ```
     *(This runs the dashboard on `http://localhost:5173`)*

3. **Open the Dashboard:** Open `http://localhost:5173` in your normal browser, enter your product links, and hit **Start Bot**!
