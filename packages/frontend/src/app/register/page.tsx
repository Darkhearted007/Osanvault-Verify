import LoginPage from '@/app/login/page';

export default function RegisterPage() {
  return <RegisterInner />;
}

function RegisterInner() {
  return (
    <div className="container flex min-h-[80vh] items-center justify-center py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-brand-deepBlue">
            <span className="text-lg font-bold text-brand-gold">OV</span>
          </div>
          <h1 className="text-2xl font-bold text-brand-deepBlue dark:text-white">Create Account</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Join Nigeria&apos;s first blockchain property verification platform
          </p>
        </div>

        <div className="rounded-lg border bg-card p-8 shadow-sm">
          <form className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">First Name</label>
                <input
                  type="text"
                  placeholder="John"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">Last Name</label>
                <input
                  type="text"
                  placeholder="Doe"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-foreground">Email</label>
              <input
                type="email"
                placeholder="you@example.com"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-foreground">Phone Number</label>
              <input
                type="tel"
                placeholder="+234 800 000 0000"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-foreground">Role</label>
              <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                <option value="user">Property Owner / Buyer</option>
                <option value="surveyor">Surveyor</option>
                <option value="lawyer">Lawyer</option>
                <option value="government_officer">Government Officer</option>
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-foreground">Password</label>
              <input
                type="password"
                placeholder="Min. 8 characters"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-foreground">Confirm Password</label>
              <input
                type="password"
                placeholder="Re-enter password"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <button className="flex h-11 w-full items-center justify-center rounded-md bg-brand-deepBlue px-4 py-2 text-sm font-medium text-white hover:bg-brand-deepBlue/90">
              Create Account
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            <p>
              Already have an account?{' '}
              <a href="/login" className="text-brand-deepBlue hover:underline dark:text-brand-gold">
                Sign in
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}