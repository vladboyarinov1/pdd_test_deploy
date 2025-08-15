import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { fetchFullStat } from '@/features/full-stat/full-stat-slice';
import {
  startTest,
  setAnswer,
  finishTest,
  skipQuestion,
  goToQuestion,
  fetchExtraQuestions,
  setTestCompleted,
  resetTest
} from '@/features/pdd-ticket/pdd-ticket-slice';
import { useAppDispatch, useAppSelector } from '@/hooks/hooks';
import { Card, Button, Typography, SegmentedProgress } from '@/shared/ui';

import s from './test-screen.module.scss';

type Mode = 'ticket' | 'topic' | 'exam';

export const TestScreen = ({ mode }: { mode: Mode }) => {
  const { topicId, ticketId } = useParams();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { currentTest, status, finishStatus } = useAppSelector(
    (state) => state.pddTicket
  );
  const {
    questions,
    answers,
    result,
    testId,
    currentQuestionIndex,
    skippedQuestions,
    initialQuestionIds,
    extraQuestions,
    initialMistakesCount,
    extraQuestionsFetched
  } = currentTest;
  const selectedCategory = useAppSelector(
    (state) => state.pddTicket.selectedCategory
  );
  const [, setShowHint] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(1200);
  const [startTime, setStartTime] = useState<number | null>(null);
  const questionNumbersRef = useRef<HTMLDivElement>(null);
  const currentQuestion = questions[currentQuestionIndex];
  useEffect(() => {
    if (result) {
      dispatch(setTestCompleted(true));
      dispatch(fetchFullStat());
    } else {
      dispatch(setTestCompleted(false));
    }
  }, [result, dispatch]);
  useEffect(() => {
    if (mode === 'topic' && topicId) {
      dispatch(
        startTest({
          mode: 'topic',
          id: parseInt(topicId),
          categoryId: selectedCategory
        })
      );
    } else if (mode === 'ticket' && ticketId) {
      dispatch(
        startTest({
          mode: 'ticket',
          id: parseInt(ticketId),
          categoryId: selectedCategory
        })
      );
    } else if (mode === 'exam') {
      dispatch(startTest({ mode: 'exam', categoryId: selectedCategory }));
    }
    return () => {
      dispatch(resetTest());
    };
  }, [mode, topicId, ticketId, dispatch, selectedCategory]);
  useEffect(() => {
    if (
      mode === 'exam' &&
      currentQuestion &&
      initialQuestionIds.includes(currentQuestion.id)
    ) {
      const selectedAnswerId = answers[currentQuestion.id];
      if (selectedAnswerId !== undefined) {
        const selectedAnswer = currentQuestion.answers.find(
          (a) => a.id === selectedAnswerId
        );
        if (
          !selectedAnswer?.correct &&
          !extraQuestions[currentQuestion.id] &&
          initialMistakesCount <= 2 &&
          extraQuestionsFetched < initialMistakesCount &&
          extraQuestionsFetched < 2
        ) {
          dispatch(
            fetchExtraQuestions({
              questionId: currentQuestion.id,
              categoryId: selectedCategory
            })
          );
        }
      }
    }
  }, [
    answers,
    mode,
    initialQuestionIds,
    extraQuestions,
    dispatch,
    selectedCategory,
    currentQuestion,
    initialMistakesCount,
    extraQuestionsFetched
  ]);
  useEffect(() => {
    if (questionNumbersRef.current) {
      const currentQuestionElement =
        questionNumbersRef.current.children[currentQuestionIndex];
      if (currentQuestionElement) {
        currentQuestionElement.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
          inline: 'center'
        });
      }
    }
  }, [currentQuestionIndex]);

  const hasAnswer =
    currentQuestion && answers[currentQuestion.id] !== undefined;
  const selectedAnswer = hasAnswer
    ? currentQuestion.answers.find((a) => a.id === answers[currentQuestion.id])
    : null;
  const isCorrect = selectedAnswer?.correct || false;
  const isLastSlide = currentQuestionIndex === questions.length - 1;
  const unansweredQuestions = questions
    .filter((q) => answers[q.id] === undefined)
    .map((q) => questions.indexOf(q));
  const isLastUnanswered =
    unansweredQuestions.length === 1 &&
    unansweredQuestions[0] === currentQuestionIndex;

  const handleFinish = useCallback(() => {
    if (!testId || result) return;
    if (startTime === null) return;

    const answersArray = Object.entries(answers).map(
      ([question_id, answer_id]) => ({
        question_id: parseInt(question_id, 10),
        answer_id
      })
    );

    dispatch(finishTest({ testId, answers: answersArray }));
  }, [testId, result, answers, currentQuestion, dispatch, startTime]);

  useEffect(() => {
    if (status === 'succeeded' && !result && startTime === null) {
      setStartTime(Date.now());
    }
  }, [status, result, startTime]);

  useEffect(() => {
    if (result) return;
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleFinish();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [handleFinish, result]);

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    const fm = minutes < 10 ? `0${minutes}` : minutes;
    const fs = seconds < 10 ? `0${seconds}` : seconds;
    return `${fm} м : ${fs} с`;
  };

  const getNextUnansweredQuestionIndex = (): number => {
    let nextIndex = questions.findIndex(
      (q, index) => index > currentQuestionIndex && answers[q.id] === undefined
    );
    if (nextIndex === -1) {
      nextIndex = questions.findIndex((q) => answers[q.id] === undefined);
    }
    return nextIndex;
  };

  const handleAnswer = (answerId: number) => {
    if (answers[currentQuestion.id] !== undefined) return;
    const sel = currentQuestion.answers.find((a) => a.id === answerId);
    dispatch(setAnswer({ questionId: currentQuestion.id, answerId }));

    if (isLastUnanswered) {
      if (sel?.correct) {
        handleFinish();
      } else {
        setShowHint(true);
      }
      return;
    }

    if (isLastSlide) {
      if (sel?.correct) {
        const nextIndex = getNextUnansweredQuestionIndex();
        if (nextIndex !== -1 && nextIndex !== currentQuestionIndex) {
          dispatch(goToQuestion(nextIndex));
        } else {
          handleFinish();
        }
      } else {
        setShowHint(true);
      }
      return;
    }

    if (sel?.correct) {
      const nextIndex = getNextUnansweredQuestionIndex();
      if (nextIndex !== -1 && nextIndex !== currentQuestionIndex) {
        dispatch(goToQuestion(nextIndex));
      } else {
        handleFinish();
      }
    } else {
      setShowHint(true);
    }
  };

  const handleNext = () => {
    const nextIndex = getNextUnansweredQuestionIndex();
    if (nextIndex !== -1 && nextIndex !== currentQuestionIndex) {
      dispatch(goToQuestion(nextIndex));
    } else {
      handleFinish();
    }
  };

  const handleSkip = () => {
    dispatch(skipQuestion());
    handleNext();
  };

  const renderQuestionNumbers = () => {
    return (
      <div className={s.questionNumbersContainer} ref={questionNumbersRef}>
        {questions.map((q, index) => {
          let bgColor = 'transparent';
          let textColor = 'var(--caption)';
          let borderColor: string;
          if (answers[q.id] !== undefined) {
            const chosenAnswer = q.answers.find((a) => a.id === answers[q.id]);
            borderColor = chosenAnswer?.correct ? 'green' : 'red';
          } else if (index === currentQuestionIndex) {
            bgColor = 'var(--caption)';
            textColor = 'var(--primary-container)';
            borderColor = 'var(--caption)';
          } else if (skippedQuestions.includes(index)) {
            borderColor = 'var(--caption)';
          } else {
            borderColor = 'transparent';
          }
          return (
            <div
              key={q.id}
              onClick={() => dispatch(goToQuestion(index))}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  dispatch(goToQuestion(index));
                }
              }}
              role="button"
              tabIndex={0}
              title={`Вопрос ${index + 1}`}
            >
              <Typography
                className={`${s.questionNumber} ${index === currentQuestionIndex ? s.activeQuestion : ''}`}
                style={{
                  backgroundColor: bgColor,
                  color: textColor,
                  border: `2px solid ${borderColor}`
                }}
              >
                {' '}
                №{index + 1}
              </Typography>
            </div>
          );
        })}
      </div>
    );
  };
  const calculateTestDuration = () => {
    if (!result) return 0;

    const startDate = new Date(result.started_at);
    const finishDate = new Date(result.finished_at);

    return Math.floor((finishDate.getTime() - startDate.getTime()) / 1000);
  };
  if (finishStatus === 'succeeded' && result) {
    const correctAnswers = questions.reduce((score, question) => {
      const selectedAnswerId = answers[question.id];
      const selectedAnswer = question.answers.find(
        (a) => a.id === selectedAnswerId
      );
      return score + (selectedAnswer?.correct ? 1 : 0);
    }, 0);
    const total = questions.length;
    const incorrectAnswers = total - correctAnswers;
    return (
      <div className={s.resultWrapper}>
        <div className={s.resultTime}>
          <Typography variant="title" style={{ color: 'var(--caption)' }}>
            {result ? formatTime(calculateTestDuration()) : 'Н/Д'}
          </Typography>
        </div>
        <div>
          <Card>
            <div className={s.resultTitle}>
              <Typography variant="title">
                {result.passed === true ? 'Экзамен сдан' : 'Экзамен не сдан'}
              </Typography>
            </div>
            <div>
              <div className={s.progress}>
                <SegmentedProgress
                  leftNumber={correctAnswers}
                  rightNumber={incorrectAnswers}
                />
              </div>
              <div className={s.progressInfo}>
                <Typography>Без ошибок/c ошибками</Typography>{' '}
                <Typography>
                  {correctAnswers + '/' + incorrectAnswers}
                </Typography>
              </div>
              <div className={s.resultButtons}>
                {result.passed === true ? (
                  <div>
                    <Button
                      className={s.mainButton}
                      variant="outline"
                      onClick={() => navigate('/')}
                    >
                      {' '}
                      На главную{' '}
                    </Button>
                  </div>
                ) : (
                  <div>
                    <Button
                      className={s.mainButton}
                      variant="outline"
                      onClick={() => {
                        if (mode === 'exam') {
                          dispatch(
                            startTest({
                              mode: 'exam',
                              categoryId: selectedCategory
                            })
                          );
                        } else {
                          dispatch(
                            startTest({
                              mode,
                              id: parseInt(ticketId || (topicId as string))
                            })
                          );
                        }
                      }}
                    >
                      {' '}
                      Попробовать ещё раз{' '}
                    </Button>
                  </div>
                )}
                <div>
                  <Button
                    variant="link"
                    onClick={() => navigate('/tests', { replace: true })}
                  >
                    {' '}
                    Все билеты{' '}
                  </Button>
                </div>
              </div>
            </div>
          </Card>{' '}
          <Card padding="16px">
            {' '}
            <Typography variant="title" style={{ marginTop: '24px' }}>
              {' '}
              Комментарии к ответам{' '}
            </Typography>
            <div className={s.commentsSection}>
              {questions.map((question, index) => {
                const selectedAnswerId = answers[question.id];
                const selectedAnswer = question.answers.find(
                  (a) => a.id === selectedAnswerId
                );

                const correctAnswer = question.answers.find((a) => a.correct);

                return (
                  <div key={question.id} className={s.questionComment}>
                    <div className={s.question}>
                      <div className={s.num} style={{ display: 'flex' }}>
                        <div>
                          {' '}
                          <Typography
                            style={{ wordBreak: 'normal' }}
                            variant="subtitle"
                          >
                            {index + 1}
                          </Typography>
                        </div>
                        <div>
                          <Typography variant="subtitle">.</Typography>
                        </div>
                      </div>
                      <div>
                        <Typography variant="subtitle">
                          {question.question}
                        </Typography>
                      </div>
                    </div>
                    {!selectedAnswer && (
                      <>
                        <div
                          style={{
                            padding: '24px 16px',
                            borderRadius: '20px',
                            backgroundColor: '#DD434D40',
                            marginBottom: '8px'
                          }}
                          className={s.answerOption}
                        >
                          <Typography variant="rich">
                            {' '}
                            На вопрос не дан ответ{' '}
                          </Typography>
                        </div>
                        {correctAnswer && (
                          <div
                            style={{
                              padding: '24px 16px',
                              borderRadius: '20px',
                              backgroundColor: '#3BB86540'
                            }}
                            className={s.answerOption}
                          >
                            <Typography variant="rich">
                              {correctAnswer.answer}
                            </Typography>
                            <div className={s.commentContainer}>
                              <Typography>
                                {question.hint || 'Комментарий отсутствует'}
                              </Typography>
                            </div>
                          </div>
                        )}
                      </>
                    )}{' '}
                    {selectedAnswer && (
                      <>
                        {selectedAnswer.correct ? (
                          <div
                            style={{
                              padding: '24px 16px',
                              borderRadius: '20px',
                              backgroundColor: '#3BB86540'
                            }}
                            className={s.answerOption}
                          >
                            <Typography variant="rich">
                              {selectedAnswer.answer}
                            </Typography>
                            <div className={s.commentContainer}>
                              <Typography>
                                {question.hint || 'Комментарий отсутствует'}
                              </Typography>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div
                              style={{
                                padding: '24px 16px',
                                borderRadius: '20px',
                                backgroundColor: '#DD434D40',
                                marginBottom: '8px'
                              }}
                              className={s.answerOption}
                            >
                              <Typography variant="rich">
                                {selectedAnswer.answer}
                              </Typography>
                              <div className={s.commentContainer}>
                                <Typography>Неправильный ответ</Typography>
                              </div>
                            </div>
                            {correctAnswer && (
                              <div
                                style={{
                                  padding: '24px 16px',
                                  borderRadius: '20px',
                                  backgroundColor: '#3BB86540'
                                }}
                                className={s.answerOption}
                              >
                                <Typography variant="rich">
                                  {correctAnswer.answer}
                                </Typography>
                                <div className={s.commentContainer}>
                                  <Typography>
                                    {question.hint || 'Комментарий отсутствует'}
                                  </Typography>
                                </div>
                              </div>
                            )}
                          </>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    );
  }

  if (finishStatus === 'loading') {
    return <div>Завершение теста...</div>;
  }

  if (finishStatus === 'failed') {
    return <div>Ошибка при завершении теста</div>;
  }

  if (questions.length === 0) return <div>Загрузка...</div>;

  return (
    <div className={s.wrapper}>
      <div className={s.time}>
        <Typography style={{ color: 'var(--caption)' }} variant="title">
          {formatTime(timeRemaining)}
        </Typography>
      </div>
      {renderQuestionNumbers()}{' '}
      <Card>
        {currentQuestion.image && (
          <div className={s.img}>
            <img src={currentQuestion.image} alt="question visual" />
          </div>
        )}{' '}
        <Typography
          variant="title"
          style={{ lineHeight: 1.1 }}
          className={s.questionText}
        >
          {currentQuestion.question}
        </Typography>
        <div>
          {currentQuestion.answers.map((answer) => {
            const isSelected = answers[currentQuestion.id] === answer.id;
            const isIncorrectSelected = isSelected && !isCorrect;
            return (
              <div
                key={answer.id}
                onClick={() => handleAnswer(answer.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    handleAnswer(answer.id);
                  }
                }}
                role="button"
                tabIndex={0}
                className={`${s.answerOption} ${isSelected && !answer.correct ? s.selectedAnswer : ''}`}
                style={{
                  cursor:
                    answers[currentQuestion.id] !== undefined
                      ? 'default'
                      : 'pointer'
                }}
              >
                <Typography variant="rich" className={s.answer}>
                  {answer.answer}
                </Typography>{' '}
                {isIncorrectSelected && (
                  <>
                    <Typography>Это неправильный ответ.</Typography>{' '}
                    <Typography>
                      {currentQuestion.hint || 'Подсказка отсутствует'}
                    </Typography>
                  </>
                )}
              </div>
            );
          })}
        </div>
        {isLastUnanswered ? (
          hasAnswer &&
          !isCorrect && (
            <div className={s.controlPanel}>
              <Button onClick={handleFinish} style={{ marginTop: '8px' }}>
                {' '}
                Завершить тест{' '}
              </Button>
            </div>
          )
        ) : (
          <div className={s.controlPanel}>
            {!hasAnswer && !isLastSlide && (
              <Button
                variant="link"
                onClick={handleSkip}
                style={{ margin: '0 8px' }}
              >
                {' '}
                Пропустить{' '}
              </Button>
            )}{' '}
            {hasAnswer &&
              !isCorrect &&
              !isLastSlide &&
              unansweredQuestions.length > 0 && (
                <Button onClick={handleNext} style={{ marginTop: '8px' }}>
                  {' '}
                  Далее{' '}
                </Button>
              )}{' '}
            {isLastSlide &&
              !isLastUnanswered &&
              unansweredQuestions.length > 0 && (
                <Button onClick={handleNext} style={{ marginTop: '8px' }}>
                  {' '}
                  Перейти к пропущенным вопросам{' '}
                </Button>
              )}{' '}
            {hasAnswer && !isCorrect && unansweredQuestions.length === 0 && (
              <Button onClick={handleFinish} style={{ marginTop: '8px' }}>
                {' '}
                Завершить тест{' '}
              </Button>
            )}
          </div>
        )}
      </Card>
    </div>
  );
};
