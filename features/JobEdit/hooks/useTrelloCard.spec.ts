import sinon from 'sinon';
import { act, waitFor, renderHook } from '@testing-library/react';

import useTrelloCard from './useTrelloCard';

const STUBBED_NOTIFICATIONS = (message: string, options?: any) => [
  message,
  options
];

describe('Unit | Features | Job Edit | Hooks | Use Trello Card', () => {
  afterEach(() => sinon.restore());

  test('should request for trello card URL', async () => {
    const setValue = sinon.spy();
    const onSubmit = sinon.spy();
    let promptCalled = false;
    window.prompt = jest.fn().mockImplementation(() => {
      promptCalled = true;
      return true;
    });

    const { result } = renderHook(() =>
      useTrelloCard(STUBBED_NOTIFICATIONS, setValue, onSubmit)
    );
    await act(async () => {
      result.current.openTrelloCardInputPrompt();
      await waitFor(() => promptCalled); // eslint-disable-line
    });

    expect(window.prompt).toHaveBeenCalled();
  });

  test('should call on submit method on confirm trello card delete', async () => {
    const setValue = sinon.spy();
    const onSubmit = sinon.stub();

    const { result } = renderHook(() =>
      useTrelloCard(STUBBED_NOTIFICATIONS, setValue, onSubmit)
    );
    await act(async () => {
      result.current.confirmTrelloCardDelete();
    });
    expect(onSubmit.called).toBeTruthy();
  });

  test('should show delete card prompt ', async () => {
    const setValue = sinon.spy();
    const onSubmit = sinon.stub();

    const { result } = renderHook(() =>
      useTrelloCard(STUBBED_NOTIFICATIONS, setValue, onSubmit)
    );
    await act(async () => {
      await result.current.openTrelloCardDeletePrompt();
    });
    expect(result.current.isDeleteTrelloCardPromptVisible).toBeTruthy();
  });
});
