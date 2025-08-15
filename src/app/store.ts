import { configureStore } from '@reduxjs/toolkit';

import authReducer from '@/features/auth/auth-slice';
import backgroundColorReducer from '@/features/background-color-slice/background-color-slice';
import baseCourseReducer from '@/features/base-course/base-course-slice';
import fullStatReducer from '@/features/full-stat/full-stat-slice';
import onboardingReducer from '@/features/onboarding/onboarding-slice';
import pddTicketReducer from '@/features/pdd-ticket/pdd-ticket-slice';
import themeReducer from '@/features/theme/theme-slice';

export const store = configureStore({
  reducer: {
    theme: themeReducer,
    auth: authReducer,
    baseCourse: baseCourseReducer,
    pddTicket: pddTicketReducer,
    onboarding: onboardingReducer,
    backgroundColor: backgroundColorReducer,
    fullStat: fullStatReducer
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
