const mongoose = require('mongoose');

const settingSchema = new mongoose.Schema(
    {
        /* =========================
         * 1. CÀI ĐẶT CHUNG
         * ========================= */
        general: {
            user_sitename: {
                type: String,
                default: 'Sàn Thương Mại Điện Tử',
            },
            seller_sitename: {
                type: String,
                default: 'Kênh Người Bán',
            },
            admin_sitename: {
                type: String,
                default: 'Trang Quản Trị',
            },
            site_email: {
                type: String,
                default: '',
            },

            site_phone: {
                type: String,
                default: '',
            },


            address: {
                type: String,
                default: '',
            },

            maintenance_mode: {
                type: Boolean,
                default: false,
            },

            allow_register: {
                type: Boolean,
                default: true,
            },
            copyright: {
                type: String,
                default: '',
            },

            introduction: {
                type: String,
                default: '',
            },

            facebook: { type: String, default: '' },
            instagram: { type: String, default: '' },
            youtube: { type: String, default: '' },
        },

        /* =========================
         * 2. CÀI ĐẶT GIAO DIỆN
         * ========================= */
        appearance: {
            logo: {
                type: String, // URL image
                default: '',
            },

            favicon: {
                type: String,
                default: '',
            },

            user_color: {
                type: String,
                default: '#0ea5e9',
            },

            supplier_color: {
                type: String,
                default: '#f97316', // orange-500
            },

            admin_color: {
                type: String,
                default: '#22c55e', // green-500
            },

            banner_images: [
                {
                    image: String,
                    link: String,
                    order: Number,
                },
            ],
        },

        /* =========================
         * 3. CMS (NỘI DUNG HIỂN THỊ)
         * ========================= */
        cms: {
            homepage: {
                headline: {
                    type: String,
                    default: '',
                },

                sub_headline: {
                    type: String,
                    default: '',
                },
            },




            notifications: {
                popup_enabled: {
                    type: Boolean,
                    default: false,
                },

                popup_content: {
                    type: String,
                    default: '',
                },
            },
        },

        /* =========================
         * META
         * ========================= */
        updated_by: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
    },
    {
        timestamps: true,
        collection: 'settings',
    }
);

const Setting =
    mongoose.models.Setting || mongoose.model('Setting', settingSchema);

module.exports = Setting;
