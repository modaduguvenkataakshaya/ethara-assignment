const Message = require('../models/message.model');
const Project = require('../models/project.model');

exports.getMessages = async (req, res, next) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const isMember = project.members.some(
      (m) => m.toString() === req.user._id
    );
    const isCreator = project.createdBy.toString() === req.user._id;

    if (req.user.role !== 'admin' && !isMember && !isCreator) {
      return res.status(403).json({ success: false, message: 'Access denied to this project chat' });
    }

    const messages = await Message.find({ projectId })
      .populate('sender', 'name email')
      .sort({ timestamp: 1 });

    res.status(200).json({ success: true, count: messages.length, messages });
  } catch (error) {
    next(error);
  }
};
