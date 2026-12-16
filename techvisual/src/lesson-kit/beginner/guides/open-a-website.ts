import { loadPage, NO_FAULTS } from '../../../lessons/open-a-website/sim';
import { check, part } from '../guideParts';
import type { Activity } from '../types';

const guide: Activity = {
  heading: 'Follow a page from your laptop',
  layout: 'route',
  see: 'You know a shop by its name. A delivery driver needs its address. Your browser uses a name service to look up the address before it can ask for the page.',
  predict: check('When your browser sees a new website name, what must it find first?', ['The page colours', 'The site’s network address', 'The number of photos'], 1, 'The network needs an address before it can connect. DNS is the lookup service.', ["Colours are in the page content, which has not arrived yet.", "", "Photos arrive after the browser connects to the site."]),
  interact: 'Follow the request from your laptop through the router, name lookup, connection and response.',
  understand: 'The router forwards data. DNS (Domain Name System) answers the name lookup. The browser then opens a connection to the web server.',
  practise: 'Try the saved-address case and watch which lookup the browser skips.',
  break: 'Disconnect the name service. Start a fresh lookup without a saved address.',
  fix: 'Reconnect the name service. Use a new website name to check that the lookup works and the page arrives.',
  validate: check('The address lookup fails and the browser has no saved address. What happens next?', ['The browser waits for an address before connecting', 'The server sends the page immediately', 'A newer browser can invent the address'], 0, 'Until a lookup or a saved entry gives an address, the browser cannot contact this server.', ["", "The server has not received a request. How could it send the page?", "A newer browser still needs a valid address to reach this server."]),
  terms: [['Packet', 'A small piece of data sent across a network.'], ['Router', 'A device that forwards data toward its destination.'], ['DNS', 'The service that looks up network addresses for names.']],
  choices: ['New website name', 'Address already saved'], run: 'Move request one step', faultLabel: 'Disconnect name service', fixLabel: 'Reconnect name service', positions: 5,
  frame: ({ input, position, fault }) => {
    const cached = input === 1;
    const result = loadPage({ ...NO_FAULTS, cachedAddress: cached, primaryResolverDown: fault, backupResolver: false });
    const stalled = result.outcome === 'dnsError' && position >= 2;
    const lookup = cached ? [
      { at: 0, label: 'Website name', caption: 'The browser checks for a saved address for this name.' },
      { at: 0, label: 'Saved address', caption: 'The saved address is still valid. The browser skips the name lookup.' },
      { at: 1, label: 'Connection request', caption: 'The router forwards a connection request to the saved server address.' },
    ] : [
      { at: 0, label: 'Website name', caption: 'The browser has a name and needs an address.' },
      { at: 1, label: 'Address question', caption: 'The router forwards the lookup from the laptop.' },
      { at: 2, label: 'Address answer', caption: 'The name service returns the web server’s address.' },
    ];
    const step = stalled ? { at: 2, label: 'Lookup failed', caption: 'The lookup gets no answer. The web server has received no page request.' } : [
      ...lookup,
      { at: 3, label: 'Page request', caption: 'The browser opens a connection to the web server and asks for the page.' },
      { at: 0, label: 'Page response', caption: 'The server sends the page back to the browser.' },
    ][position]!;
    return {
      parts: [
        part('browser', 'laptop', 'Your browser', position >= 4 && !stalled ? 'Page received' : 'Asking for shop.example'),
        part('router', 'router', 'Home router', 'Forwards requests'),
        part('dns', 'rack', 'Name service', fault ? 'Disconnected' : cached ? 'Lookup skipped' : 'Knows the server address', fault ? 'bad' : undefined),
        part('web', 'rack', 'Web server', position >= 3 && !stalled ? 'Connection open' : 'Waiting for request'),
      ],
      packet: { at: step.at, label: step.label },
      caption: step.caption,
      recovered: position === 4 && !cached && result.outcome === 'loaded',
      result: stalled ? 'Page unavailable · no address' : position >= 4 ? 'Page received' : 'Request in progress',
    };
  },
};

export default guide;
