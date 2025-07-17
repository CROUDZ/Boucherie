// src/app/loading.tsx
export default function Loading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 flex items-center justify-center p-4">
      <div className="text-center space-y-8 max-w-md w-full">
        {/* Logo animé générique */}
        <div className="relative mx-auto w-fit">
          <div className="w-20 h-20 bg-gradient-to-br from-rose-900 to-rose-700 rounded-3xl flex items-center justify-center shadow-xl shadow-rose-400/20 animate-pulse">
            <div className="bg-rose-200 w-6 h-10 rounded-sm transform rotate-12 relative">
              <div className="absolute -top-1 -right-3 w-2 h-12 bg-rose-400 rounded-md"></div>
            </div>
          </div>
          
          {/* Animation circulaire */}
          <div className="absolute inset-0 rounded-3xl border-4 border-rose-200/30 animate-ping"></div>
          
          {/* Élément décoratif animé */}
          <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full animate-bounce"></div>
        </div>

        {/* Message générique */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-gray-800 animate-pulse">
            Préparation de vos produits
          </h2>
          
          <p className="text-gray-600 max-w-md mx-auto">
            Nous préparons avec soin votre expérience
          </p>
        </div>

        {/* Barre de progression alternative */}
        <div className="w-full max-w-xs mx-auto">
          <div className="relative pt-1">
            <div className="overflow-hidden h-2.5 mb-4 text-xs flex rounded-full bg-gray-200">
              <div className="flex flex-col justify-center rounded-full bg-gradient-to-r from-rose-700 to-amber-500 w-[45%] animate-progress-grow"></div>
            </div>
          </div>
        </div>

        {/* Animation de points */}
        <div className="flex justify-center space-x-2">
          {[...Array(3)].map((_, i) => (
            <div 
              key={i}
              className="w-3 h-3 rounded-full animate-pulse"
              style={{ 
                animationDelay: `${i * 0.2}s`,
                backgroundColor: i % 2 === 0 ? '#b45309' : '#9f1239'
              }}
            ></div>
          ))}
        </div>
      </div>
    </div>
  );
}