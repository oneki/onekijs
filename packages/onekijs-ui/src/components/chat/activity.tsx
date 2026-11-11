import styled from 'styled-components';
import { chatActivityStyle } from './activityStyle';
import ActivityComponent from './components/ActivityComponent';

/**
 * The activity of the assistant in an answer: the steps (preparation, reasoning, tool calls) as a vertical rail,
 * folded into a summary pill when the answer is complete. Reads its options from the `Chat` that contains it
 */
const Activity = styled(ActivityComponent)`
  ${chatActivityStyle}
`;

export default Activity;
