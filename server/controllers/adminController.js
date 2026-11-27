const User = require('../models/User');

/**
 * @desc    Get Admin Dashboard stats and registered users (safe fields only)
 * @route   GET /api/admin
 * @access  Private (Admin only)
 */
const getAdminDashboard = async (req, res, next) => {
  try {
    const [totalUsers, totalManagers, totalAdmins, users] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      User.countDocuments({ role: 'manager' }),
      User.countDocuments({ role: 'admin' }),
      User.find().select('-password').sort({ createdAt: -1 }).limit(20)
    ]);

    res.status(200).json({
      success: true,
      message: 'Admin dashboard data fetched successfully',
      stats: {
        totalAccounts: totalUsers + totalManagers + totalAdmins,
        totalUsers,
        totalManagers,
        totalAdmins,
        systemHealth: 'Good'
      },
      users: users.map((u) => ({
        id: u._id,
        name: u.name,
        email: u.email,
        role: u.role,
        createdAt: u.createdAt
      })),
      recentActivities: [
        { title: 'Admin dashboard accessed by ' + req.user.name, time: 'Just now' },
        { title: 'JWT middleware & role authorization active', time: 'System check' },
        { title: 'MongoDB connection healthy', time: 'Online' }
      ]
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get Manager Dashboard overview
 * @route   GET /api/admin/manager
 * @access  Private (Manager or Admin)
 */
const getManagerDashboard = async (req, res, next) => {
  try {
    const teamMembersCount = await User.countDocuments({ role: 'user' });

    res.status(200).json({
      success: true,
      stats: {
        teamMembers: teamMembersCount,
        activeProjects: 8,
        pendingApprovals: 4
      },
      recentActivities: [
        'Approved project proposal from Team A',
        'Reviewed performance reports',
        'Scheduled team meeting for next week',
        'Assigned new tasks to team members'
      ]
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAdminDashboard, getManagerDashboard };

