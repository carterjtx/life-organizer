export default function PageWrapper({ children }) {
  return (
    <div className="page-enter w-full max-w-3xl mx-auto px-4 md:px-6 py-6 pb-24 md:pb-6">
      {children}
    </div>
  );
}
