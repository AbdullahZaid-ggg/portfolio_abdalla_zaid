export default function NotFound() {
  return (
    <div className="kernel-panic">
      <div className="kernel-panic-content">
        <pre className="kernel-text">
{`[  0.000000] Kernel panic - not syncing: PAGE NOT FOUND
[  0.000001] 
[  0.000002] The requested URL was not found on this server.
[  0.000003] That's an error.
[  0.000004] 
[  0.000005] Path: ${typeof window !== 'undefined' ? window.location.pathname : '/'}
[  0.000006] 
[  0.000007] The system has halted.
[  0.000008] 
[  0.000009] Press the button below to return to a working state.
[  0.000010] ────────────────────────────────────────────────`}
        </pre>
        <a href="/" className="kernel-reboot">
          [ Reboot System ]
        </a>
      </div>
    </div>
  );
}
