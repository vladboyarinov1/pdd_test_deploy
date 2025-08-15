import s from './bottom-register.module.scss';
import { EXTERNAL_DOMAINS } from '@/config.ts';

export const BottomRegister = () => {
  return (
    <div className={s.bottomBlock}>
      <p>
        Зарегистрируйтесь абсолютно бесплатно, чтобы получить доступ к VR-урокам
        и урокам в режиме онлайн с реальным преподавателем и живым общением
      </p>
      <a href={EXTERNAL_DOMAINS.registerPage} target={'_blank'}>
        Регистрация
      </a>
    </div>
  );
};
