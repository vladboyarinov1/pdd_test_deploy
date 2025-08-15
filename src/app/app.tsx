import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom';

import { Layout } from '@/components/layout/layout';
import { verifyTelegramAuth } from '@/features/auth/auth-slice';
import { setBackgroundColor } from '@/features/background-color-slice/background-color-slice';
// eslint-disable-next-line import/extensions
import { fetchVersion } from '@/features/onboarding/onboarding-slice.ts';
import { setTheme } from '@/features/theme/theme-slice';
import { useAppDispatch, useAppSelector } from '@/hooks/hooks';
import {
  Course,
  HelpPage,
  HelpDetail,
  Home,
  Lesson,
  SimLesson,
  PreCourses,
  TestList,
  TestModeSelector,
  TestScreen,
  Video,
  PddText
} from '@/pages';
import { Logo } from '@/shared/assets/icons/components/logo';
import { LogoAnimation, SignupBonusModal, Slider } from '@/shared/ui';

import s from './app.module.scss';

const themeColors = {
  light: '#FEFEFE',
  dark: '#29302C'
};

export const App = () => {
  const version = useAppSelector((state) => state.onboarding.version);
  const isAuth = useAppSelector((state) => !!state.auth.token);
  const onboardingCompleted = useAppSelector(
    (state) => state.onboarding.completed
  );
  const theme = useAppSelector((state) => state.theme.value);
  const backgroundColor = useAppSelector(
    (state) => state.backgroundColor.color
  );

  const dispatch = useAppDispatch();
  const [isLoading, setIsLoading] = useState(true);
  const [windowHeight, setWindowHeight] = useState(window.innerHeight);
  const [isSignupOpen, setSignupOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const openSignupModal = () => setSignupOpen(true);
  const gradient =
    theme === 'dark'
      ? 'linear-gradient(rgba(41, 48, 44, 1) 0%, rgba(172, 207, 65, 0.3) 20%, rgba(59, 184, 101, 0.3) 45%, rgb(59, 184, 101, 0.4) 70%, rgba(41, 48, 44, 1) 100%)'
      : 'linear-gradient(rgba(255, 255, 255, 1) 0%, rgba(172, 207, 65, 1) 20%, rgba(59, 184, 101, 1) 45%, rgb(59, 184, 101) 70%, rgba(255, 255, 255, 1) 100%)';

  useEffect(() => {
    if (navigator.platform.includes('Mac'))
      document.body.classList.add('mac-os');
    if (/iPhone|iPad|iPod/i.test(navigator.userAgent))
      document.body.classList.add('ios');
  }, []);

  useEffect(() => {
    if (!isAuth && location.pathname !== '/') navigate('/');
  }, [isAuth, location.pathname]);

  useEffect(() => {
    const webApp = window.Telegram?.WebApp;
    if (!webApp) return;

    const currentTheme = webApp.colorScheme;
    dispatch(setTheme(currentTheme));
    dispatch(setBackgroundColor(themeColors[currentTheme]));
    webApp.expand();

    const handleThemeChange = () => {
      const updatedTheme = webApp.colorScheme;
      dispatch(setTheme(updatedTheme));
      dispatch(setBackgroundColor(themeColors[updatedTheme]));
    };

    webApp.onEvent('themeChanged', handleThemeChange);
    return () => {
      webApp.offEvent('themeChanged', handleThemeChange);
    };
  }, [dispatch]);

  useEffect(() => {
    if (window.Telegram?.WebApp)
      window.Telegram.WebApp.setBackgroundColor(backgroundColor);
  }, [backgroundColor]);

  useEffect(() => {
    document.body.classList.toggle('dark-theme', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    const handleResize = () => setWindowHeight(window.innerHeight);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (window.Telegram?.WebApp) {
      const initData = window.Telegram.WebApp.initData;
      if (initData && !isAuth) dispatch(verifyTelegramAuth(initData));
    }
    dispatch(fetchVersion());
    const timer = setTimeout(() => setIsLoading(false), 3000);
    return () => clearTimeout(timer);
  }, [isAuth, dispatch]);

  useEffect(() => {
    if (!version) return;
    const storedVersion = localStorage.getItem('appVersion');

    if (storedVersion !== version) {
      const reload = () => {
        localStorage.setItem('appVersion', version);
        window.location.reload();
      };
      if ('caches' in window) {
        caches
          .keys()
          .then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
          .catch((err) => console.warn('CacheStorage clean error', err))
          .finally(reload);
      } else {
        reload();
      }
    }
  }, [version]);

  if (!onboardingCompleted) {
    return (
      <div className={s.appOnboardingWrapper} style={{ backgroundColor }}>
        {isLoading ? (
          <>
            <div className={s.logoCenterContainer}>
              <LogoAnimation />
            </div>
            <div className={s.versionLabel}>v{version}</div>
          </>
        ) : (
          <motion.div
            className={s.motionBackground}
            initial={{ clipPath: 'circle(10% at 50% 50%)' }}
            animate={{ clipPath: 'circle(100% at 50% 50%)' }}
            transition={{ duration: 0.5, ease: 'linear' }}
            style={{ background: gradient }}
          >
            <div className={s.logoAbsoluteContainer}>
              <motion.div
                initial={{ y: 0 }}
                animate={{ y: -windowHeight * 0.43, scale: 0.65 }}
                transition={{ duration: 0.7, ease: 'linear' }}
              >
                <Logo color={theme === 'light' ? '#153826' : '#B7C6C2'} />
              </motion.div>
            </div>
            <Slider />
          </motion.div>
        )}
      </div>
    );
  }

  return (
    <div>
      <Layout onFavoriteClick={openSignupModal}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/pre-courses" element={<PreCourses />} />
          <Route path="/courses" element={<Video />} />
          <Route path="/courses/sim" element={<SimLesson />} />
          <Route path="/courses/:courseId" element={<Course />} />
          <Route
            path="/courses/:courseId/lesson/:lessonId"
            element={<Lesson />}
          />
          <Route path="/tests" element={<TestModeSelector />} />
          <Route path="/tests/topics" element={<TestList mode="topic" />} />
          <Route path="/tests/tickets" element={<TestList mode="ticket" />} />
          <Route
            path="/test/topic/:topicId"
            element={<TestScreen mode="topic" />}
          />
          <Route path="/tests/exam" element={<TestScreen mode="exam" />} />
          <Route
            path="/test/ticket/:ticketId"
            element={<TestScreen mode="ticket" />}
          />
          <Route path="/help" element={<HelpPage />} />
          <Route path="/help/:id" element={<HelpDetail />} />
          <Route path="/text" element={<PddText />} />
          <Route path="/text/:id" element={<PddText />} />
        </Routes>
      </Layout>

      <SignupBonusModal
        isOpen={isSignupOpen}
        onClose={() => setSignupOpen(false)}
      />
    </div>
  );
};
