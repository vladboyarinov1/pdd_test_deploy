import { EXTERNAL_DOMAINS } from '@/config';
import { Modal, Shape, Typography } from '@/shared/ui';

import s from './signup-bonus-modal.module.scss';

import chat from '@/shared/assets/icons/chat.webp?url';
import sign from '@/shared/assets/icons/signmax.webp?url';
import star from '@/shared/assets/icons/star.webp?url';
import vr from '@/shared/assets/icons/vr.webp?url';

type SignupBonusModalProps = {
  isOpen: boolean;
  onClose: () => void;
};
export const SignupBonusModal = ({
  isOpen,
  onClose
}: SignupBonusModalProps) => {
  return (
    <div>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        content={
          <div className={s.wrapper}>
            <img className={s.sign} src={sign} alt="Sign" />{' '}
            <img className={s.star} src={star} alt="Star" />{' '}
            <img className={s.chat} src={chat} alt="Chat" />{' '}
            <img className={s.vr} src={vr} alt="Vr" />
            <div className={s.title}>
              <Typography variant="title">
                {' '}
                Зарегистрируйтесь, чтобы получить доступ ко всем
                возможностям{' '}
              </Typography>
              <div className={s.free}>Бесплатно</div>
            </div>
            <div className={s.shape}>
              <div className={s.pair}>
                <Shape
                  type="circle"
                  size={146}
                  text={`Лекции в прямом эфире`}
                />{' '}
                <Shape type="octagon" size={146} text="В вашем часовом поясе" />
              </div>

              <div className={s.pair}>
                <Shape
                  type="square"
                  size={110}
                  text="Допкурс в формате VR для телефона"
                />{' '}
                <Shape
                  type="triangle"
                  size={155}
                  text="Онлайн чат с лектором"
                />
              </div>
            </div>
          </div>
        }
        buttons={[
          {
            label: 'Зарегистрироваться',
            onClick: () => {
              window.open(EXTERNAL_DOMAINS.registerPage, '_blank');
            },
            variant: 'outline'
          },
          {
            label: 'Узнать больше',
            onClick: () => {
              window.open(EXTERNAL_DOMAINS.registerPage, '_blank');
            },
            variant: 'link'
          }
        ]}
      />
    </div>
  );
};
