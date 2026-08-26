# Lector biónico

Convierte PDF, Word (`.docx`), Markdown, `.txt` o texto pegado en **lectura biónica**: la parte inicial de cada palabra va en negrita para anclar la mirada. Todo corre **en el navegador**; los archivos no se suben a ningún servidor.

Live: [https://lectura-bionica.vercel.app](https://lectura-bionica.vercel.app)

## Desarrollo

```bash
npm install
npm run dev
```

Abre la URL que muestre Vite (por defecto `http://localhost:5173`).

```bash
npm test
npm run build
npm run preview
```

## Uso

1. Elige **PDF**, **Word**, **TXT**, **Markdown** o **Pegar**.
2. Convierte. Ajusta intensidad de negrita, tamaño e interlineado sin volver a extraer el archivo.
3. **Enfoque** a pantalla completa (Esc para salir).
4. Exporta: copiar, `.txt`, `.html` o **PDF**.
5. **Recientes** guarda las últimas 10 conversiones en `localStorage`.
6. Cambia idioma **ES / EN** y tema sistema / claro / oscuro.

## Límites

- Máximo 10 MB por archivo.
- PDF con texto seleccionable (no OCR en escaneados).
- Word solo `.docx` (no `.doc` antiguo).

## Despliegue (Vercel)

El proyecto es un sitio estático Vite. `vercel.json` apunta `outputDirectory` a `dist`.

```bash
npx vercel --prod
```
