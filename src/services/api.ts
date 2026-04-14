import { ipAddress } from '../../Api/IpPublic';

export const apiAbsenMasuk = async (pegawai_id: number, foto_base64: string, latitude?: string | null, longitude?: string | null) => {
    try {
        const response = await fetch(`${ipAddress}/absen-masuk`, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
                'ngrok-skip-browser-warning': 'true'
            },
            body: JSON.stringify({ pegawai_id, foto_absen: foto_base64, latitude, longitude })
        });
        const data = await response.json();
        return { success: response.ok, status: response.status, ...data };
    } catch (error) {
        console.error('absenMasuk Error:', error);
        return { success: false, message: 'Gagal terhubung ke server' };
    }
};

export const apiCekStatus = async (pegawai_id: number) => {
    try {
        const response = await fetch(`${ipAddress}/cek-absen`, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
                'ngrok-skip-browser-warning': 'true'
            },
            body: JSON.stringify({ pegawai_id })
        });
        const data = await response.json();
        return { success: response.ok, ...data };
    } catch (error) {
        console.error('cekStatus Error:', error);
        return { success: false, message: 'Gagal terhubung ke server' };
    }
};

export const apiAbsenKeluar = async (absensi_id: number, foto_base64?: string) => {
    try {
        const response = await fetch(`${ipAddress}/absen-keluar/${absensi_id}`, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
                'ngrok-skip-browser-warning': 'true'
            },
            body: JSON.stringify({ foto_absen: foto_base64 })
        });
        const data = await response.json();
        return { success: response.ok, status: response.status, ...data };
    } catch (error) {
        console.error('absenKeluar Error:', error);
        return { success: false, message: 'Gagal terhubung ke server' };
    }
};

export const fetchPegawais = async () => {
    try {
        const response = await fetch(`${ipAddress}/pegawai`, {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
                'ngrok-skip-browser-warning': 'true'
            }
        });
        const data = await response.json();
        return { success: response.ok, ...data };
    } catch (error) {
        console.error('fetchPegawais Error:', error);
        return { success: false, message: 'Gagal memuat data pegawai' };
    }
};

export const apiRegisterPegawai = async (payload: any) => {
    try {
        const response = await fetch(`${ipAddress}/pegawai`, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
                'ngrok-skip-browser-warning': 'true'
            },
            body: JSON.stringify(payload)
        });
        const data = await response.json();
        if (!response.ok) {
            console.error('apiRegisterPegawai Error Response:', data);
            return { success: false, message: data.message || 'Terjadi kesalahan validasi', errors: data.errors };
        }
        return { success: true, ...data };
    } catch (error: any) {
        console.error('apiRegisterPegawai Error:', error.message);
        return { success: false, message: 'Gagal terhubung ke server' };
    }
};
