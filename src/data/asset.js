/* Путь к файлу из public с учётом базового каталога сборки.
   На GitHub Pages сайт лежит в подкаталоге, поэтому абсолютный «/cases/…» не подходит. */
export const asset = (path) => import.meta.env.BASE_URL + path.replace(/^\//, '');
