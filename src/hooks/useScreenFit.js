import { useEffect } from 'react';

/* Пункт 7: раздел должен занимать ровно один экран — и там, где это физически
   так, доводчик прокрутки обязан работать; там, где содержимое в экран не лезет
   (мелкий телефон, крупный системный шрифт, низкий ноутбук), прилипание нужно
   снимать.

   Иначе получается перетягивание: доводчик тянет раздел к началу, человек
   листает к его концу, и до нижней части содержимого не добраться. Ровно это и
   выглядело как «криво автоскроллит» (пункт 12).

   CSS сам про высоту содержимого ничего не знает — медиазапроса «элемент выше
   окна» нет. Поэтому меряем здесь и ставим на раздел data-fits="0"; всё
   остальное делает CSS (см. .section-screen[data-fits='0']).

   Мерять берёмся не на каждый кадр, а на изменение размера: ResizeObserver
   ловит и поворот экрана, и подгрузку картинок, и смену чехла в конфигураторе,
   от которой раздел меняет высоту.

   Пункт 12, вторая половина. Снять выравнивание с самого высокого раздела
   недостаточно: точки прилипания соседей остаются, и браузер тянет к ним. На
   телефоне это выглядело так: до конфигуратора не доскроллить вообще —
   отпускаешь палец, и тебя отбрасывает назад на первый экран; стрелка «вниз» с
   первого экрана тоже не работала, потому что цель плавной прокрутки браузер
   заранее пересчитывает в ближайшую точку прилипания, а ею оказывался тот же
   первый экран.

   Отсюда правило: если хоть один раздел в экран не влез, доводчик на этой
   странице выключается целиком (html[data-snap="off"]). Половинчатые варианты
   проверены и не работают:

     — оставить высокому разделу выравнивание: с его начала не уйти, браузер
       возвращает на него с 1100 и с 1400px;
     — снять выравнивание только у него: браузер уводит на соседний раздел;
     — выключать доводчик, пока высокий раздел на экране: спасает жест пальцем,
       но не программную прокрутку — цель у неё пересчитывается до начала
       движения, когда выключатель ещё не сработал.

   Так что выбор простой: либо ровные экраны и доводчик, либо свободная
   прокрутка там, где содержимое в экран не помещается. На телефоне это
   конфигуратор: в нём выбор модели, чехол, цена, цвет корпуса, две кнопки и
   четыре характеристики — в 844px такой набор не сжать, не отняв у него
   ровно то, что просили увеличить. Поэтому на телефоне доводчика нет, а
   остальные четыре раздела всё равно ровно по экрану. На пк всё влезает —
   и доводчик работает. */
export default function useScreenFit() {
  useEffect(() => {
    /* Небольшой допуск: раздел ровно в экран часто оказывается на доли пикселя
       выше из-за округления dvh и дробного масштаба. */
    const SLACK = 4;

    let frame = 0;

    /* Доводчик выключен, если хоть один раздел страницы в экран не влез */
    const syncSnap = () => {
      const root = document.documentElement;
      if (document.querySelector('.section-screen[data-fits="0"]')) {
        root.setAttribute('data-snap', 'off');
      } else {
        root.removeAttribute('data-snap');
      }
    };

    const measure = () => {
      frame = 0;
      /* clientHeight корневого элемента, а не window.innerHeight: это ровно та
         высота, против которой браузер считает 100dvh, а под мобильной
         эмуляцией innerHeight к тому же возвращает размер окна браузера. */
      const screen = document.documentElement.clientHeight;

      document.querySelectorAll('.section-screen').forEach((section) => {
        const fits = section.getBoundingClientRect().height <= screen + SLACK;
        if (fits) section.removeAttribute('data-fits');
        else section.setAttribute('data-fits', '0');
      });

      syncSnap();
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('resize', schedule);
    window.addEventListener('orientationchange', schedule);

    /* Наблюдаем за самими разделами: их высота меняется и без изменения окна */
    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);

    if (observer) {
      document.querySelectorAll('.section-screen').forEach((section) => observer.observe(section));
    }

    return () => {
      window.removeEventListener('resize', schedule);
      window.removeEventListener('orientationchange', schedule);
      if (observer) observer.disconnect();
      document.documentElement.removeAttribute('data-snap');
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
}
