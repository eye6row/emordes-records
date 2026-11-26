# Emordes Records Archive

Static site. All records live in data/records.json.

## Add a record
1. Put photos in images/ (max 1200px) and make a 500px thumbnail named t_<file>.jpg (see optimize script in git history, Pillow thumbnail).
2. Append an object to "records" in data/records.json with: id, title, artist, year, label, catalog, country, genres[], condition, price, images[{src,label}], main (index of main image), notes, tracklist[{section,tracks[]}], research{summary,links[{label,url}]}.
3. Label images honestly (front, back, inner sleeve). Do not claim sealed or graded unless verified.
4. Commit and deploy: vercel --prod
