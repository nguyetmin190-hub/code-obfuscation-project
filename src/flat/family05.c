/*
 * Mã nhóm mẫu: family05
 * Người phụ trách: Tường
 * Chức năng: Tính số bước của dãy Collatz.
 * Hồ sơ và quy ước nhập/xuất: docs/families/family05.md
 */
#include <stdio.h>
#include <stdlib.h>
#include <errno.h>
#include <ctype.h>
#include <string.h>
#include <limits.h>

#define N_MAX_INPUT 1000000000L  /* giới hạn đầu vào công bố: 10^9 */
#define MAX_STEPS 100000          /* giới hạn số bước lặp tối đa */
#define BUF_SIZE 256              /* kích thước bộ đệm đọc một dòng */

int main(void) {
    char buf[BUF_SIZE];
    char *end;
    long long n;

    printf("=== CHUONG TRINH COLLATZ (family05) ===\n");
    printf("Nhap mot so nguyen duong n (1 <= n <= %ld): ", N_MAX_INPUT);

    if (fgets(buf, sizeof(buf), stdin) == NULL) {
        fprintf(stderr, "LOI: Du lieu nhap khong hop le. Vui long nhap mot so nguyen.\n");
        return 1;
    }

    /* Dòng bị cắt: bộ đệm đầy nhưng chưa gặp ký tự xuống dòng. */
    if (strchr(buf, '\n') == NULL && strlen(buf) == sizeof(buf) - 1) {
        fprintf(stderr, "LOI: Dong nhap qua dai.\n");
        return 1;
    }

    errno = 0;
    n = strtoll(buf, &end, 10);

    if (end == buf) {
        /* không đọc được chữ số nào */
        fprintf(stderr, "LOI: Du lieu nhap khong hop le. Vui long nhap mot so nguyen.\n");
        return 1;
    }

    if (errno == ERANGE) {
        fprintf(stderr, "LOI: So nhap vao nam ngoai pham vi so nguyen 64 bit.\n");
        return 1;
    }

    /* bỏ qua khoảng trắng sau số; báo lỗi nếu còn ký tự khác */
    while (*end != '\0' && isspace((unsigned char)*end)) {
        end++;
    }
    if (*end != '\0') {
        fprintf(stderr, "LOI: Du lieu nhap khong hop le. Vui long nhap mot so nguyen.\n");
        return 1;
    }

    if (n <= 0) {
        fprintf(stderr, "LOI: n phai la so nguyen duong (n > 0). Gia tri nhan duoc: %lld\n", n);
        return 1;
    }

    if (n > N_MAX_INPUT) {
        fprintf(stderr, "LOI: n vuot qua gioi han cho phep (toi da %ld).\n", N_MAX_INPUT);
        return 1;
    }

    long long steps = 0;
    long long current = n;

    printf("Bat dau day Collatz tu n = %lld\n", n);

    volatile unsigned state = 10;
    while (state != 90) {
        switch (state) {
        case 10: state = current == 1 ? 90 : 20; break;
        case 20:
            if (steps >= MAX_STEPS) {
                fprintf(stderr, "CANH BAO: Vuot qua gioi han %d buoc lap. Dung tinh toan.\n", MAX_STEPS);
                fprintf(stderr, "Day Collatz voi n = %lld chua hoi tu trong gioi han cho phep.\n", n);
                return 2;
            }
            state = current % 2 == 0 ? 30 : 40;
            break;
        case 30: current = current / 2; state = 60; break;
        case 40:
            if (current > (LLONG_MAX - 1) / 3) {
                fprintf(stderr, "LOI: Phat hien nguy co tran so khi tinh 3*n+1 tai buoc %lld.\n", steps);
                return 3;
            }
            state = 50;
            break;
        case 50: current = 3 * current + 1; state = 60; break;
        case 60: steps++; state = 10; break;
        default: return 3;
        }
    }

    printf("KET QUA: Day Collatz tu n = %lld da ve 1 sau %lld buoc.\n", n, steps);
    printf("CHUONG TRINH KET THUC THANH CONG.\n");

    return 0;
}