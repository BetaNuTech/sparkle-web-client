import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import sinon from 'sinon';
import moment from 'moment';
import FDBFactory from 'fake-indexeddb/lib/FDBFactory';
import createDeficientItem from '../../../helpers/createDeficientItem';
import { admin } from '../../../../__mocks__/users';
import { fullProperty } from '../../../../__mocks__/properties';
import deficientItemsApi from '../../../../common/services/api/deficientItems';
import DeficientItemEdit from '../../../../features/DeficientItemEdit/index';
import deepClone from '../../../helpers/deepClone';
import wait from '../../../helpers/wait';

describe('Unit | features | Deficient Item Edit', () => {
  afterEach(() => {
    sinon.restore();
    new FDBFactory(); // eslint-disable-line
    return wait(600);
  });

  it('should request for transition to pending', async () => {
    // Stub update
    // Copies what is sent, as the updates are cleared in place once saved
    let published = [];
    const update = sinon
      .stub(deficientItemsApi, 'update')
      .callsFake(async (...args) => {
        published = deepClone(args);
      });

    const unpublishedUpdates = {
      currentPlanToFix: 'plan to fix',
      currentResponsibilityGroup: 'site_level_manages_vendor',
      currentDueDate: moment().unix()
    };
    const expected = { ...unpublishedUpdates, state: 'pending' };
    const props = {
      user: admin,
      property: fullProperty,
      deficientItem: createDeficientItem({
        state: 'requires-action',
        id: 'deficiency-1'
      }),
      propertyIntegration: {},
      sendNotification: sinon.spy(),
      unpublishedUpdates,
      firestore: {},
      isMobile: false,
      isOnline: true
    };
    render(<DeficientItemEdit {...props} />);

    await wait(200);

    const updatePendingAction = screen.queryAllByTestId(
      'action-update-pending'
    )[0];
    expect(updatePendingAction).toBeTruthy();

    userEvent.click(updatePendingAction);
    await waitFor(() => expect(update.called).toEqual(true));
    const [, actual] = published;
    await wait(600);

    expect(actual).toMatchObject(expected);
  });

  it('should request for transition to incomplete', async () => {
    // Stub update
    // Copies what is sent, as the updates are cleared in place once saved
    let published = [];
    const update = sinon
      .stub(deficientItemsApi, 'update')
      .callsFake(async (...args) => {
        published = deepClone(args);
      });

    const unpublishedUpdates = {
      currentReasonIncomplete: 'current reason incomplete'
    };
    const expected = { ...unpublishedUpdates, state: 'incomplete' };
    const props = {
      user: admin,
      property: fullProperty,
      deficientItem: createDeficientItem({
        state: 'overdue',
        id: 'deficiency-1'
      }),
      propertyIntegration: {},
      sendNotification: sinon.spy(),
      unpublishedUpdates,
      firestore: {},
      isMobile: false,
      isOnline: true
    };
    render(<DeficientItemEdit {...props} />);

    await wait(100);

    const action = screen.queryAllByTestId('action-update-incomplete')[0];
    expect(action).toBeTruthy();

    userEvent.click(action);
    await waitFor(() => expect(update.called).toEqual(true));
    const [, actual] = published;
    await wait(600);

    expect(actual).toMatchObject(expected);
  });

  it('should request for transition to go-back', async () => {
    // Stub update
    // Copies what is sent, as the updates are cleared in place once saved
    let published = [];
    const update = sinon
      .stub(deficientItemsApi, 'update')
      .callsFake(async (...args) => {
        published = deepClone(args);
      });

    const unpublishedUpdates = {};
    const expected = { ...unpublishedUpdates, state: 'go-back' };
    const props = {
      user: admin,
      property: fullProperty,
      deficientItem: createDeficientItem({
        state: 'incomplete',
        id: 'deficiency-1'
      }),
      propertyIntegration: {},
      sendNotification: sinon.spy(),
      unpublishedUpdates,
      firestore: {},
      isMobile: false,
      isOnline: true
    };
    render(<DeficientItemEdit {...props} />);

    await wait(100);

    const action = screen.queryAllByTestId('action-go-back')[0];
    expect(action).toBeTruthy();

    userEvent.click(action);
    await waitFor(() => expect(update.called).toEqual(true));
    const [, actual] = published;
    await wait(600);

    expect(actual).toMatchObject(expected);
  });

  it('should request for transition to closed', async () => {
    // Stub update
    // Copies what is sent, as the updates are cleared in place once saved
    let published = [];
    const update = sinon
      .stub(deficientItemsApi, 'update')
      .callsFake(async (...args) => {
        published = deepClone(args);
      });

    const unpublishedUpdates = {};
    const expected = { ...unpublishedUpdates, state: 'closed' };
    const props = {
      user: admin,
      property: fullProperty,
      deficientItem: createDeficientItem({
        state: 'deferred',
        id: 'deficiency-1'
      }),
      propertyIntegration: {},
      sendNotification: sinon.spy(),
      unpublishedUpdates,
      firestore: {},
      isMobile: false,
      isOnline: true
    };
    render(<DeficientItemEdit {...props} />);

    await wait(100);

    const action = screen.queryAllByTestId('action-duplicate')[0];
    expect(action).toBeTruthy();

    userEvent.click(action);
    await waitFor(() => expect(update.called).toEqual(true));
    const [, actual] = published;
    await wait(600);

    expect(actual).toMatchObject(expected);
  });

  it('should request for transition to closed on "Confirm Complete Now"', async () => {
    // Stub update
    // Copies what is sent, as the updates are cleared in place once saved
    let published = [];
    const update = sinon
      .stub(deficientItemsApi, 'update')
      .callsFake(async (...args) => {
        published = deepClone(args);
      });

    const unpublishedUpdates = {
      currentCompleteNowReason: 'complete now reason'
    };
    const expected = { ...unpublishedUpdates, state: 'closed' };
    const props = {
      user: admin,
      property: fullProperty,
      deficientItem: createDeficientItem({
        state: 'requires-action',
        id: 'deficiency-1'
      }),
      propertyIntegration: {},
      sendNotification: sinon.spy(),
      unpublishedUpdates,
      firestore: {},
      isMobile: false,
      isOnline: true
    };
    render(<DeficientItemEdit {...props} />);

    await wait(100);
    const completeNowAction = screen.queryAllByTestId('action-complete-now')[0];
    userEvent.click(completeNowAction);
    await wait(100);

    const completeNowReasonTextarea = screen.queryByTestId(
      'item-complete-now-reason-textarea'
    );
    fireEvent.change(completeNowReasonTextarea, {
      target: { value: 'complete now reason' }
    });

    const action = screen.queryAllByTestId('action-confirm-complete-now')[0];
    expect(action).toBeTruthy();
    expect(action).toBeEnabled();

    userEvent.click(action);
    await waitFor(() => expect(update.called).toEqual(true));
    const [, actual] = published;
    await wait(600);

    expect(actual).toMatchObject(expected);
  });

  it('should request for transition to deferred', async () => {
    // Stub update
    // Copies what is sent, as the updates are cleared in place once saved
    let published = [];
    const update = sinon
      .stub(deficientItemsApi, 'update')
      .callsFake(async (...args) => {
        published = deepClone(args);
      });

    const deferredDate = moment().add(2, 'days');
    const formatedDeferredDate = deferredDate.format('YYYY-MM-DD');

    const unpublishedUpdates = {
      currentDeferredDate: moment(formatedDeferredDate).unix()
    };
    const expected = { ...unpublishedUpdates, state: 'deferred' };
    const props = {
      user: admin,
      property: fullProperty,
      deficientItem: createDeficientItem({
        state: 'requires-action',
        id: 'deficiency-1'
      }),
      propertyIntegration: {},
      sendNotification: sinon.spy(),
      unpublishedUpdates,
      firestore: {},
      isMobile: false,
      isOnline: true
    };
    render(<DeficientItemEdit {...props} />);

    await wait(100);
    const deferAction = screen.queryAllByTestId('action-defer')[0];
    userEvent.click(deferAction);
    await wait(100);

    const deferredDateInput = screen.queryAllByTestId(
      'item-deferred-date-input'
    )[0];
    fireEvent.change(deferredDateInput, {
      target: { value: formatedDeferredDate }
    });

    const action = screen.queryAllByTestId('action-confirm-defer')[0];
    expect(action).toBeTruthy();

    userEvent.click(action);
    await waitFor(() => expect(update.called).toEqual(true));
    const [, actual] = published;
    await wait(600);

    expect(actual).toMatchObject(expected);
  });
});
