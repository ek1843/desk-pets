import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="text-center py-20">
      <h1 className="text-3xl font-extrabold mb-3">Page not found</h1>
      <p className="text-[var(--color-ink-700)] mb-6">
        The page you're looking for doesn't exist or isn't available right now.
      </p>
      <Link to="/" className="btn btn-primary">
        Back to Home
      </Link>
    </div>
  );
}
