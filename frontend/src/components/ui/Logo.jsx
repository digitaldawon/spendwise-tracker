export default function Logo({ className = "" }) {
  return (
    <span className={"brand-logo w-36 " + className}>
      <img
        src="/dawon-spendwise.png"
        alt="Dawon SpendWise"
        width="2000"
        height="2000"
      />
    </span>
  );
}
