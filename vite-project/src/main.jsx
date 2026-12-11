import { createRoot } from "react-dom/client";
import "./index.css";

const root = createRoot(document.getElementById("root"));

const show = (e) =>
  root.render(
    <pre style={{ padding: 20, color: "red", whiteSpace: "pre-wrap" }}>
      {String(e?.stack || e?.message || e)}
    </pre>
  );

window.addEventListener("error", (ev) => show(ev.error || ev.message));

Promise.all([
  import("react-router-dom"),
  import("react-hot-toast"),
  import("./context/AuthContext"),
  import("./App"),
])
  .then(([{ BrowserRouter }, { Toaster }, { AuthProvider }, { default: App }]) => {
    root.render(
      <BrowserRouter>
        <AuthProvider>
          <App />
          <Toaster />
        </AuthProvider>
      </BrowserRouter>
    );
  })
  .catch(show);