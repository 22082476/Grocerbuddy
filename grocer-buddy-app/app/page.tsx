import { redirect } from 'next/navigation';

export default function Page() {
  // Server-side redirect to the login page so the root path goes directly to /login
  redirect('/login');
}
