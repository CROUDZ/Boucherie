// src/app/loading.tsx
export default function Loading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 flex items-center justify-center p-4">
      <div className="text-center space-y-8">
        {/* Logo animé */}
        <div className="relative mx-auto">
          <div className="w-20 h-20 bg-gradient-to-br from-bordeaux-600 to-bordeaux-800 rounded-3xl flex items-center justify-center shadow-2xl shadow-bordeaux-500/20 animate-pulse">
            <span className="text-white font-bold text-3xl font-display">
              B
            </span>
          </div>
          {/* Cercles animés autour du logo */}
          <div className="absolute inset-0 rounded-3xl border-2 border-bordeaux-300 animate-ping"></div>
          <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-br from-gold-400 to-gold-600 rounded-full animate-bounce"></div>
        </div>

        {/* Titre */}
        <div className="space-y-2">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 font-display">
            Boucherie Tradition
          </h2>
          <p className="text-gold-600 font-medium tracking-wide">
            Excellence & Savoir-faire
          </p>
        </div>

        {/* Message de chargement */}
        <div className="space-y-4">
          <p className="text-lg text-gray-600 animate-pulse">
            Chargement en cours...
          </p>

          {/* Barre de progression stylisée */}
          <div className="w-64 h-2 bg-gray-200 rounded-full overflow-hidden mx-auto">
            <div className="h-full bg-gradient-to-r from-bordeaux-500 to-gold-500 rounded-full animate-pulse"></div>
          </div>
        </div>

        {/* Points de chargement */}
        <div className="flex justify-center space-x-2">
          <div className="w-3 h-3 bg-bordeaux-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
          <div className="w-3 h-3 bg-gold-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
          <div className="w-3 h-3 bg-bordeaux-500 rounded-full animate-bounce"></div>
        </div>
      </div>
    </div>
  );
}
