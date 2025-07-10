const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('out')); // Servir les fichiers statiques

// Route pour lire un fichier JSON
app.get('/api/content/:filename', async (req, res) => {
    try {
        const filename = req.params.filename;
        const filePath = path.join(__dirname, 'content', `${filename}.json`);
        
        const data = await fs.readFile(filePath, 'utf8');
        const jsonData = JSON.parse(data);
        
        res.json(jsonData);
    } catch (error) {
        console.error('Erreur lecture:', error);
        res.status(500).json({ error: 'Erreur lors de la lecture du fichier' });
    }
});

// Route pour sauvegarder un fichier JSON
app.post('/api/content/:filename', async (req, res) => {
    try {
        const filename = req.params.filename;
        const filePath = path.join(__dirname, 'content', `${filename}.json`);
        
        // Sauvegarder le fichier
        await fs.writeFile(filePath, JSON.stringify(req.body, null, 2));
        
        // Copier aussi dans public pour le build
        const publicPath = path.join(__dirname, 'public', 'content', `${filename}.json`);
        await fs.writeFile(publicPath, JSON.stringify(req.body, null, 2));
        
        console.log(`✅ Fichier ${filename}.json sauvegardé`);
        res.json({ success: true, message: 'Fichier sauvegardé avec succès' });
    } catch (error) {
        console.error('Erreur sauvegarde:', error);
        res.status(500).json({ error: 'Erreur lors de la sauvegarde du fichier' });
    }
});

// Route pour servir la page admin
app.get('/admin', (req, res) => {
    res.redirect('/admin-simple.html');
});

app.listen(PORT, () => {
    console.log(`
🚀 Serveur d'édition de contenu démarré !
    
📝 Interface admin : http://localhost:${PORT}/admin-simple.html
🔧 API disponible  : http://localhost:${PORT}/api/content/

✅ Vous pouvez maintenant modifier vos fichiers JSON directement !
🛑 Pour arrêter : Ctrl+C
    `);
});
