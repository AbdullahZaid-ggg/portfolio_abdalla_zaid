export default function TrafficLights({ className = '' }: { className?: string }) {
  return (
    <div className={`traffic-lights ${className}`} aria-label="Window controls">
      <span className="traffic-dot red" aria-label="Close" />
      <span className="traffic-dot yellow" aria-label="Minimize" />
      <span className="traffic-dot green" aria-label="Maximize" />
    </div>
  );
}
