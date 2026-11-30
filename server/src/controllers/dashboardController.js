import Order from "../models/orderModel.js"
import Product from "../models/ProductModels.js"
import Users from "../models/UserModel.js"

export const getDashboardStats = async (req, res) => {
    try {
        const now = new Date()

        const startOfCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1)
        const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
        const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1)

        const [
            totalOrders,
            totalCustomers,
            totalProducts,
            revenueAgg,
            currentMonthStats,
            lastMonthStats,
            lastMonthCustomers,
            currentMonthCustomers,
            statusBreakdownAgg,
            monthlyRevenueAgg,
            recentOrders,
            lowStockProducts,
        ] = await Promise.all([
            Order.countDocuments(),
            Users.countDocuments({ role: { $ne: 'admin' } }),
            Product.countDocuments(),

            Order.aggregate(
                [
                    { $match: { orderStatus: { $nin: ['Cancelled', 'cancelled'] } } },
                    { $group: { _id: null, total: { $sum: '$totalAmount' } } }
                ]
            ),

            Order.aggregate([
                {
                    $match: {
                        createdAt: {
                            $gte: startOfCurrentMonth
                        },
                        orderStatus: {
                            $nin: [
                                'Cancelled', 'cancelled'
                            ]
                        }
                    }
                },
                {
                    $group: {
                        _id: null,
                        revenue: {
                            $sum: '$totalAmount'
                        },
                        orders: {$sum: 1}
                    }
                }
            ]),

            Order.aggregate([
                {
                    $match: {
                        createdAt: {
                            $gte: startOfLastMonth, $lt: startOfCurrentMonth
                        },
                        orderStatus: {
                            $nin: ['Cancelled', 'cancelled']
                        }
                    }
                },
                { $group: { _id: null, revenue: { $sum: '$totalAmount' }, orders: { $sum: 1 } } }
            ]),

            Users.countDocuments({
                role: { $ne: 'admin' },
                createdAt: { $gte: startOfLastMonth, $lt: startOfCurrentMonth },
            }),

            Users.countDocuments({
                role: { $ne: 'admin' },
                createdAt: { $gte: startOfCurrentMonth },
            }),

            Order.aggregate([
                { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
            ]),

            Order.aggregate([
                {
                    $match: {
                        createdAt: { $gte: sixMonthsAgo },
                        orderStatus: { $nin: ['Cancelled', 'cancelled'] },
                    },
                },
                {
                    $group: {
                        _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
                        revenue: { $sum: '$totalAmount' },
                        orders: { $sum: 1 },
                    },
                },
                { $sort: { '_id.year': 1, '_id.month': 1 } },
            ]),

            // Latest 5 orders
            Order.find()
                .populate('user', 'name fullname email')
                .sort({ createdAt: -1 })
                .limit(5),

            // Low stock products (stock <= 5)
            Product.find({ stock: { $lte: 5 } })
                .select('title stock price images category')
                .sort({ stock: 1 })
                .limit(5)
        ])

        const calcTrend = (current, previous) => {
            if (!previous) return current > 0 ? 100 : 0;
            return Number((((current - previous) / previous) * 100).toFixed(1));
        };

        const totalRevenue = revenueAgg[0]?.total ?? 0;
        const currRev = currentMonthStats[0]?.revenue ?? 0;
        const prevRev = lastMonthStats[0]?.revenue ?? 0;
        const currOrd = currentMonthStats[0]?.orders ?? 0;
        const prevOrd = lastMonthStats[0]?.orders ?? 0;

        const validOrdersCount = statusBreakdownAgg
            .filter((s) => s._id?.toLowerCase() !== 'cancelled')
            .reduce((sum, s) => sum + s.count, 0);

        const avgOrderValue = validOrdersCount > 0 ? Math.round(totalRevenue / validOrdersCount) : 0;

        // Build full 6-month array (fills 0 for months with no orders)
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

        const monthlyRevenue = Array.from({ length: 6 }, (_, idx) => {
            const d = new Date(now.getFullYear(), now.getMonth() - (5 - idx), 1);
            const found = monthlyRevenueAgg.find(
                (m) => m._id.year === d.getFullYear() && m._id.month === d.getMonth() + 1
            );
            return {
                label: monthNames[d.getMonth()],
                revenue: found?.revenue ?? 0,
                orders: found?.orders ?? 0,
            };
        });

        res.status(200).json({
            success: true,
            stats: {
                totalRevenue,
                totalOrders,
                totalCustomers,
                totalProducts,
                avgOrderValue,
                trends: {
                    revenue: calcTrend(currRev, prevRev),
                    orders: calcTrend(currOrd, prevOrd),
                    customers: calcTrend(currentMonthCustomers, lastMonthCustomers),
                },
                statusBreakdown: statusBreakdownAgg.map((item) => ({
                    status: item._id || 'Pending',
                    count: item.count,
                    percentage: totalOrders > 0 ? Math.round((item.count / totalOrders) * 100) : 0,
                })),
                monthlyRevenue,
                recentOrders,
                lowStockProducts,
            },
        });

    } catch (error) {
        console.error('Dashboard Stats Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server Error: Unable to fetch dashboard stats.',
            error: error.message,
        });
    }
}