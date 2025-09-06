export function sigstr(n: number) {
    if (n > 0) {
        return '+' + n;
    } else if (n < 0) {
        return '-' + Math.abs(n);
    } else {
        return '0';
    }
}