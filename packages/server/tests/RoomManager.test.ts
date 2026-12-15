import { RoomManager } from '../src/RoomManager';

const createServer = () => {
	const handlers = new Map<string, (socket: unknown) => Promise<void>>();
	const server = {
		on: jest.fn((event: string, handler: (socket: unknown) => Promise<void>) => handlers.set(event, handler)),
		to: jest.fn(() => ({ emit: jest.fn() })),
		in: jest.fn(() => ({ socketsLeave: jest.fn() })),
	};

	return { server, connect: (socket: unknown) => handlers.get('connect')!(socket) };
};

const createSocket = (userIdentifier: string) => ({
	data: { userIdentifier },
	on: jest.fn(),
	join: jest.fn(),
});

// An active room holds a TTL timer for an hour, which would keep jest from exiting.
beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

describe('RoomManager', () => {
	it('should not fetch participants on connect for a room activated by unsafeBroadcast', async () => {
		const { server, connect } = createServer();
		const fetchParticipants = jest.fn().mockRejectedValue(new Error('room is not visible to this user'));
		const roomManager = new RoomManager(server as never, fetchParticipants);

		await roomManager.unsafeBroadcast('room', new Set(['1', '2']));

		const outsider = createSocket('3');
		await connect(outsider);
		const participant = createSocket('1');
		await connect(participant);

		expect(fetchParticipants).not.toHaveBeenCalled();
		expect(outsider.join).not.toHaveBeenCalled();
		expect(participant.join).toHaveBeenCalledWith('room');
	});
});
