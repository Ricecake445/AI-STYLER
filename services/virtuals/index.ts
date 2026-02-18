import { VirtualsTokenAnalystBot } from './analystBot';
import { MockMarketProvider, MockOnchainProvider, MockSocialProvider } from './providers';

export const createDefaultVirtualsBot = (): VirtualsTokenAnalystBot => {
  return new VirtualsTokenAnalystBot({
    market: new MockMarketProvider(),
    onchain: new MockOnchainProvider(),
    social: new MockSocialProvider(),
  });
};

export * from './types';
export * from './providers';
export * from './analystBot';
export * from './formatters';
