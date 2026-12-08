export { handler } from './resolvers';
export const checkGaps = async () => {
  console.log('checkGaps called');
  return {
    summary: 'Placeholder result from ValidationPilot',
    gaps: [
      { key: 'VP-DEMO-1', problem: 'Requirement has no linked test case' }
    ]
  };
};