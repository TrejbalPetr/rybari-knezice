/** Logo klubu. Písmeno K má barvu okolního textu, aby bylo vidět i ve světlém režimu. */
export default function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="50 25 250 270" fill="none" className={className} aria-hidden="true">
      <path fill="currentColor" d="M82.387 256.71c6.685 9.678 15.22 18.228 25.308 25.29H82.387zM267.728 282h-32.872c7.414-6.394 13.767-13.985 18.88-22.45zM197.33 169.046l28.778 46.175-2.346 4.779 4.288-1.663 6.79 10.894c-6.293 19.958-20.837 35.247-39.99 41.324l-38.884-64.918-18.295 23.863v35.275c-24.475-11.253-38.92-31.852-41.51-54.016-2.225-19.036-3.695-33.811 2.398-53.547 5.226-16.928 16.32-38.314 39.112-68.481v71.962h2.784l61.25-82.33h64.432zm-89.321-90.683c-10.867 14.946-19.247 28.25-25.622 40.387V78.363z" />
      <circle cx="146.262" cy="50" r="15" stroke="#04BFAD" strokeWidth="12" />
      <path stroke="#04BFAD" strokeWidth="16" d="M140.981 60.294C73.762 142.5 76.762 174 81.262 212.5s37 70.55 86.5 75.5 85.5-34 85.5-81.5" />
      <path fill="#04BFAD" d="m229.762 214.5 31.5-62V207h-17z" />
    </svg>
  );
}
