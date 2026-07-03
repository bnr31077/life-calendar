export default function Home() {
  return (
    <div style={{ fontFamily: 'sans-serif', padding: 40, background: '#000', color: '#fff', minHeight: '100vh' }}>
      <h1>Life Calendar Wallpaper Generator</h1>
      <p>
        Картинка календаря доступна по адресу:
        <br />
        <code>/months?width=1080&amp;height=2340</code>
      </p>
      <p>Подставьте вместо 1080x2340 разрешение экрана вашего телефона.</p>
    </div>
  );
}
