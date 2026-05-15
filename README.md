# Lector biónico

Aplicación web en un solo archivo: convierte texto a **lectura biónica** (parte inicial de cada palabra en negrita para facilitar el barrido visual). Todo se procesa **en tu navegador**; los archivos no se suben a ningún servidor.

## Cómo usarlo

1. Abre [`bionic_reader_app.html`](bionic_reader_app.html) en el navegador (doble clic o arrastra el archivo a una ventana).
2. Elige una pestaña: **PDF**, **Word**, **TXT** o **Pegar**.
3. Carga un archivo o pega texto y pulsa **Convertir a lectura biónica**.
4. Puedes **copiar** el resultado como texto plano o empezar de cero con **nuevo**.

### Recomendación para PDF

Si al abrir el archivo directamente (`file://`) el PDF no carga bien, sirve la carpeta con un servidor local:

```bash
cd LecturaBionica
python3 -m http.server 8080
```

Luego entra en `http://localhost:8080/bionic_reader_app.html`.

## Formatos admitidos

| Entrada | Detalle |
|--------|---------|
| PDF | Texto seleccionable (no OCR en escaneados). Máx. 10 MB |
| Word | Solo `.docx`. Máx. 10 MB |
| TXT | UTF-8. Máx. 10 MB |
| Pegar | Cualquier texto que pegues en el cuadro |

Los archivos `.doc` antiguos no están soportados (solo `.docx`).

## Requisitos

Conexión a internet la primera vez (fuentes, iconos Tabler, PDF.js y Mammoth desde CDN).

## Licencia

Sin licencia explícita en el repositorio; ajusta según tu uso.
