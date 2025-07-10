'use client';

export default function AdminPage() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="text-center max-w-md p-8 bg-white rounded-lg shadow-md">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Administration</h1>
          <p className="text-gray-600">
            Vous allez être redirigé vers l&apos;interface d&apos;administration Netlify CMS.
          </p>
        </div>
        
        <div className="space-y-4">
          <a 
            href="/admin/index.html" 
            className="inline-block w-full px-6 py-3 bg-red-600 text-white font-medium rounded-md hover:bg-red-700 transition-colors"
          >
            Accéder à l&apos;administration
          </a>
          
          <a 
            href="/admin/debug.html" 
            className="inline-block w-full px-6 py-3 bg-gray-600 text-white font-medium rounded-md hover:bg-gray-700 transition-colors"
          >
            Page de diagnostic
          </a>
        </div>
        
        <div className="mt-6 text-sm text-gray-500">
          <p>Si vous rencontrez des problèmes, utilisez la page de diagnostic.</p>
        </div>
      </div>
    </div>
  );
}
