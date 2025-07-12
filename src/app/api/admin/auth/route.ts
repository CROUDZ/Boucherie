import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(request: NextRequest) {
  try {
    const { password } = await request.json();

    if (!password) {
      return NextResponse.json({ error: 'Mot de passe requis' }, { status: 400 });
    }

    // Vérifier le mot de passe admin
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminPassword) {
      console.error('❌ ADMIN_PASSWORD non configuré dans les variables d\'environnement');
      return NextResponse.json({ error: 'Configuration serveur incorrecte' }, { status: 500 });
    }

    if (password !== adminPassword) {
      return NextResponse.json({ error: 'Mot de passe incorrect' }, { status: 401 });
    }

    // Générer un token simple (en production, utiliser JWT)
    const token = crypto.randomBytes(32).toString('hex');

    // Créer l'objet utilisateur
    const user = {
      id: "admin-user",
      email: "admin@boucherie.local",
      app_metadata: {},
      user_metadata: {
        full_name: "Administrateur",
      },
    };

    console.log('✅ Authentification admin réussie');

    return NextResponse.json({
      token,
      user,
      message: 'Authentification réussie'
    });

  } catch (error) {
    console.error('Erreur authentification admin:', error);
    return NextResponse.json({ 
      error: 'Erreur lors de l\'authentification' 
    }, { status: 500 });
  }
}
