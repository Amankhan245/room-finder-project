const test = require('node:test');
const assert = require('node:assert/strict');
const roomRoutes = require('../routes/roomRoutes');
const Room = require('../models/Room');

test('admin can update any room listing', async () => {
  const originalFindById = Room.findById;
  const originalFindOne = Room.findOne;

  const savedRoom = {
    _id: 'room-123',
    title: 'Old title',
    rent: 4000,
    async save() {
      this.title = this.title || 'Updated';
      return this;
    }
  };

  let findByIdCalled = false;
  let findOneCalled = false;

  Room.findById = async (id) => {
    findByIdCalled = true;
    assert.equal(id, 'room-123');
    return savedRoom;
  };

  Room.findOne = async () => {
    findOneCalled = true;
    return null;
  };

  try {
    const putRoute = roomRoutes.stack.find((layer) => layer.route && layer.route.path === '/:id' && layer.route.methods.put);
    assert.ok(putRoute, 'PUT /:id route should exist');

    const req = {
      headers: {
        authorization: 'Bearer demo-local-admin'
      },
      params: { id: 'room-123' },
      body: { title: 'Updated title', rent: 5000 }
    };

    const res = {
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(payload) {
        this.payload = payload;
        return this;
      }
    };

    const protectMiddleware = putRoute.route.stack[0].handle;
    const updateHandler = putRoute.route.stack[1].handle;

    await protectMiddleware(req, res, async () => {
      await updateHandler(req, res);
    });

    assert.equal(findOneCalled, false, 'Admin edits should not call owner-scoped lookup');
    assert.equal(findByIdCalled, true, 'Admin edits should look up the room by id');
    assert.equal(savedRoom.title, 'Updated title');
    assert.equal(savedRoom.rent, 5000);
    assert.equal(res.statusCode, undefined);
    assert.equal(res.payload.room.title, 'Updated title');
  } finally {
    Room.findById = originalFindById;
    Room.findOne = originalFindOne;
  }
});
